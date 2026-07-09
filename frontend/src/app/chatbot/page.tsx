"use client";
import { useChatBot } from "@/hooks/chatbot/use-chatbot";
import { cn } from "@/lib/utils";
import { Send, XCircle } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChatBotMessageSchema, ChatBotMessageProps } from "@/schemas/conversations.schema";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

export default function ChatbotPage() {
  const {
    onStartChatting,
    onChats,
    onAiTyping,
    messageWindowRef,
    currentBot,
    loading,
    onOpenChatBot,
  } = useChatBot();

  const form = useForm<ChatBotMessageProps>({
    resolver: zodResolver(ChatBotMessageSchema),
    defaultValues: { content: "" },
  });

  return (
    <div className="h-full flex-1 flex-col justify-between flex bg-background">
      <div className="p-3.5 border-b flex justify-between items-center">
        <div className="flex gap-2 items-center">
          <Avatar>
            <AvatarImage src={currentBot?.chatBot?.icon || ""} alt="bot" />
            <AvatarFallback>BOT</AvatarFallback>
          </Avatar>
          <h2 className="font-bold text-lg">{currentBot?.name}</h2>
        </div>
        <XCircle onClick={onOpenChatBot} className="cursor-pointer" />
      </div>
      <div
        ref={messageWindowRef}
        className="flex-1 h-0 p-4 overflow-y-auto space-y-4"
      >
        {!loading ? (
          onChats.map((chat, key) => (
            <div
              key={key}
              className={cn(
                "flex",
                chat.role == "user" ? "justify-end" : "justify-start"
              )}
            >
              <div
                className={cn(
                  "p-3 rounded-lg max-w-xs",
                  chat.role == "user" ? "bg-orange text-white" : "bg-muted"
                )}
              >
                {chat.link ? (
                  <Link href={chat.link} target="_blank">
                    <Image src={chat.content} alt="image" width={200} height={200} />
                  </Link>
                ) : (
                  <p className="text-sm">{chat.content}</p>
                )}
              </div>
            </div>
          ))
        ) : (
          <p>Loading...</p>
        )}
        {onAiTyping && (
          <div className="flex justify-start">
            <div className="p-3 rounded-lg bg-muted">
              <p className="text-sm">Assistant is typing...</p>
            </div>
          </div>
        )}
      </div>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onStartChatting)}
          className="flex items-center p-3.5 border-t"
        >
          <FormField
            control={form.control}
            name="content"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormControl>
                  <Input
                    placeholder="Type your message..."
                    {...field}
                    className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <Button type="submit" className="ml-2" size="icon">
            <Send size={20} />
          </Button>
        </form>
      </Form>
    </div>
  );
}
