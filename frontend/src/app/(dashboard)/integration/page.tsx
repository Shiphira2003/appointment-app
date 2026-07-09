import InfoBar from "@/components/infobar";
import IntegrationsList from "@/components/integrations";

export const dynamic = "force-dynamic";

const IntegrationsPage = async () => {
  // Payment integrations removed — pass false for all payment connections
  const connections = {
    stripe: false,
  };

  return (
    <>
      <InfoBar />
      <IntegrationsList connections={connections} />
    </>
  );
};

export default IntegrationsPage;
