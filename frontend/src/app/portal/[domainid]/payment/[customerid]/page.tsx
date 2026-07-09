import {
  onDomainCustomerResponses,
} from "@/actions/appointment";
import PortalForm from "@/components/forms/portal/portal-form";
import React from "react";

type Props = {
  params: Promise<{
    domainid: string;
    customerid: string;
  }>;
};

const CustomerPaymentPage = async ({ params }: Props) => {
  const { domainid, customerid } = await params;
  const questions = await onDomainCustomerResponses(customerid);

  if (!questions) return null;

  return (
    <PortalForm
      email={questions.email!}
      products={[]}
      amount={0}
      domainid={domainid}
      customerId={customerid}
      questions={questions.questions}
      stripeId=""
      type="Payment"
    />
  );
};

export default CustomerPaymentPage;
