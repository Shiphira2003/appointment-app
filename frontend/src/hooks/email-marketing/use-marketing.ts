import { useEffect, useState } from "react";
import { onGetAllCustomerResponses, onGetEmailTemplate } from "@/actions/mail";
export { useEmailMarketingActions } from "./use-marketing-actions";
export { useEmailMarketingForms } from "./use-marketing-forms";

export const useAnswers = (id: string) => {
  const [answers, setAnswers] = useState<
    {
      customer: {
        questions: { question: string; answered: string | null }[];
      }[];
    }[]
  >([]);
  const [loading, setLoading] = useState<boolean>(false);

  const onGetCustomerAnswers = async () => {
    try {
      setLoading(true);
      const answer = await onGetAllCustomerResponses(id);
      setLoading(false);
      if (answer) {
        setAnswers(answer);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    onGetCustomerAnswers();
  }, []);

  return { answers, loading };
};

export const useEditEmail = (id: string) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [template, setTemplate] = useState<string>("");

  const onGetTemplate = async (id: string) => {
    try {
      setLoading(true);
      const email = await onGetEmailTemplate(id);
      if (email) {
        setTemplate(email);
      }
      setLoading(false);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    onGetTemplate(id);
  }, []);

  return { loading, template };
};
