"use server";

import { onCreateAppointment } from "../appointment";
import { onGetCurrentChatBot, onGetDomainServices } from "./get-chatbot";
import { getAvailableSlotsForDate } from "../appointment/availability";
import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

/**
 * Defines the tools the AI can use.
 */
const tools: Groq.Chat.Completions.ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "getAvailableSlotsForDate",
      description:
        "Get the available appointment slots for a specific service on a specific date. Use this when a user asks about availability.",
      parameters: {
        type: "object",
        properties: {
          date: {
            type: "string",
            description: "The date to check for availability, in YYYY-MM-DD format.",
          },
          serviceName: {
            type: "string",
            description: "The name of the service the user is interested in.",
          },
        },
        required: ["date", "serviceName"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "listServices",
      description: "List all available services offered by the business. Use this if the user asks what services are available or if they ask for availability without specifying a service.",
    },
  },
  {
    type: "function",
    function: {
      name: "createAppointment",
      description:
        "Book an appointment for a user. Use this only after confirming the service, date, time, and the user's name and email.",
      parameters: {
        type: "object",
        properties: {
          serviceName: {
            type: "string",
            description: "The name of the service to book.",
          },
          date: {
            type: "string",
            description: "The date of the appointment, in YYYY-MM-DD format.",
          },
          startTime: {
            type: "string",
            description: "The start time of the appointment, in HH:MM (24-hour) format.",
          },
          customerName: {
            type: "string",
            description: "The full name of the customer.",
          },
          customerEmail: {
            type: "string",
            description: "The email address of the customer.",
          },
        },
        required: ["serviceName", "date", "startTime", "customerName", "customerEmail"],
      },
    },
  },
];

/**
 * Processes tool calls requested by the AI.
 * @param chatbotId The ID of the chatbot domain.
 * @param toolCalls The array of tool calls from the AI's response.
 * @returns An array of tool messages with the results of the function calls.
 */
const _handleToolCalls = async (
  chatbotId: string,
  toolCalls: Groq.Chat.Completions.ChatCompletionMessageToolCall[]
): Promise<Groq.Chat.Completions.ChatCompletionToolMessageParam[]> => {
  const toolMessages: Groq.Chat.Completions.ChatCompletionToolMessageParam[] = [];

  for (const toolCall of toolCalls) {
    const functionName = toolCall.function.name;
    const functionArgs = JSON.parse(toolCall.function.arguments || "{}");
    let content: string;

    try {
      if (functionName === "listServices") {
        const services = await onGetDomainServices(chatbotId);
        content = JSON.stringify({ services });
      } else if (functionName === "getAvailableSlotsForDate") {
        const { date, serviceName } = functionArgs;

        const allServices = await onGetDomainServices(chatbotId);
        const targetService = allServices?.find(
          (s) => s.name.toLowerCase() === serviceName.toLowerCase()
        );

        if (!targetService) {
          content = JSON.stringify({ error: `Service "${serviceName}" not found.` });
        } else {
          const availableSlots = await getAvailableSlotsForDate(chatbotId, targetService.id, date);
          content = JSON.stringify({ slots: availableSlots.map((s) => s.startLocal) });
        }
      } else if (functionName === "createAppointment") {
        const { serviceName, date, startTime, customerName, customerEmail } = functionArgs;
        const bookingResult = await onCreateAppointment(
          chatbotId,
          serviceName,
          date,
          startTime,
          customerName,
          customerEmail
        );
        content = JSON.stringify(bookingResult);
      } else {
        content = JSON.stringify({ error: `Unknown tool: ${functionName}` });
      }
    } catch (error: any) {
      console.error(`Error executing tool ${functionName}:`, error);
      content = JSON.stringify({ error: `An error occurred while executing the tool: ${error.message}` });
    }

    toolMessages.push({
      tool_call_id: toolCall.id,
      role: "tool",
      name: functionName,
      content: content,
    });
  }

  return toolMessages;
};


/**
 * Handles the AI conversation logic by sending a prompt to the Groq API.
 *
 * @param chatbotId The ID of the chatbot (domain) to provide context.
 * @param chats The current conversation history.
 * @param role The role of the current speaker ('user' or 'assistant').
 * @param message The new message to be processed.
 * @returns The AI's response.
 */
export const onAiChatBotAssistant = async (
  chatbotId: string,
  chats: { role: "user" | "assistant"; content: string }[],
  role: "user" | "assistant",
  message: string
) => {
  try {
    // 1. Get the business-specific chatbot settings (name, welcome message, etc.)
    const bot = await onGetCurrentChatBot(chatbotId);

    if (!bot) {
      return {
        response: "I'm sorry, I can't seem to find my configuration. Please try again later.",
      };
    }

    // 2. Construct the system prompt to give the AI its persona and instructions.
    const systemPrompt = `You are a friendly and professional booking assistant for the business named "${bot.name
      }".
    Your goal is to answer customer questions and help them book appointments.
    - Be concise and helpful.
    - If you don't know the answer, say "I'm not sure about that, but I can connect you with a team member."
    - The current date is ${new Date().toISOString().split("T")[0]}.
    - You have tools to list available services, check for available appointment slots, and create an appointment.
    - Before creating an appointment, you MUST collect the user's full name and email address.
    - If a user asks for availability without specifying a service, you MUST first ask them which service they are interested in and list the available services using your tool.
    - Here is some information about our help desk questions that you can use to answer user questions:
    ${bot.helpdesk
        .map((h) => `Question: ${h.question}\nAnswer: ${h.answer}`)
        .join("\n")}
    `;

    // 3. Format the conversation history for the API call.
    const conversation = [
      { role: "system", content: systemPrompt },
      ...chats,
      { role, content: message },
    ];

    // 4. First call to the Groq API, allowing it to use tools.
    const response = await groq.chat.completions.create({
      messages: conversation as any,
      model: "llama3-8b-8192", // A fast and powerful model
      tools: tools as any,
      tool_choice: "auto",
    });

    const responseMessage = response.choices[0]?.message;

    // 5. Check if the AI wants to call a function.
    if (responseMessage.tool_calls) {
      // Add the assistant's intent to call a tool to the conversation
      const assistantMessageWithTools = responseMessage;
      conversation.push(assistantMessageWithTools);

      // Execute the tools and get their results
      const toolMessages = await _handleToolCalls(chatbotId, responseMessage.tool_calls);

      // Add the tool results to the conversation
      conversation.push(...toolMessages);

      // 6. Make a second call to the API with the tool's result.
      // The AI will now use this data to generate a natural language response.
      const finalResponse = await groq.chat.completions.create({
        messages: conversation as any,
        model: "llama3-8b-8192",
      });

      const aiFinalResponse = finalResponse.choices[0]?.message?.content;

      if (aiFinalResponse) {
        return { response: aiFinalResponse };
      }
    }

    // If no tool was called, return the initial response.
    const aiResponse = responseMessage.content;

    if (aiResponse) {
      return { response: aiResponse };
    }

    return { response: "I'm sorry, I'm having trouble thinking right now." };
  } catch (error) {
    console.error("AI Chatbot Error:", error);
    return {
      response: "An error occurred. Please try again.",
    };
  }
};

// We need a helper action to get chatbot details from the backend.
// This would typically call a backend endpoint like `GET /api/chatbots/:id`
export const onGetCurrentChatBot = async (domainId: string) => {
  try {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:5050";
    const response = await fetch(`${backendUrl}/api/bot/${domainId}`);
    if (!response.ok) {
      console.error(`Failed to fetch chatbot settings for domain ${domainId}`);
      return null;
    }
    const botConfig = await response.json();
    // Adapt the backend response to the shape the frontend expects
    return {
      name: botConfig.name,
      welcomeMessage: botConfig.welcomeMessage || "Hello! How can I help you today?",
      helpdesk: botConfig.helpdesk || [],
      defaultServiceId: botConfig.defaultServiceId || "default-service-id", // A fallback service ID
    };
  } catch (error) {
    console.error("Error in onGetCurrentChatBot:", error);
    return null;
  }
};

/**
 * Fetches all active services for a given domain.
 */
export const onGetDomainServices = async (domainId: string) => {
  try {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:5050";
    const response = await fetch(`${backendUrl}/api/business/${domainId}/services`);
    if (!response.ok) {
      return null;
    }
    const data = await response.json();
    return data.services as { id: string; name: string; durationMins: number }[];
  } catch (error) {
    console.error("Error fetching domain services:", error);
    return null;
  }
};