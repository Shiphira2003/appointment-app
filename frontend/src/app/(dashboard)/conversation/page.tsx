import { onGetAllAccountDomains } from "@/actions/settings";
import ConversationMenu from "@/components/conversations";
import Messenger from "@/components/conversations/messenger";
import InfoBar from "@/components/infobar";
import { Separator } from "@/components/ui/separator";
import React from "react";

export const dynamic = "force-dynamic";

type Props = {};

const ConversationPage = async (props: Props) => {
  const domains = await onGetAllAccountDomains();
  return (
    <div className="w-full h-full flex flex-col md:flex-row overflow-hidden">
      {/* Conversation menu: visible on md+, hidden on mobile */}
      <div className="hidden md:block md:w-[280px] lg:w-[320px] shrink-0 border-r overflow-y-auto">
        <ConversationMenu domains={domains?.domains} />
      </div>

      <Separator orientation="vertical" className="hidden md:block" />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <div className="px-3 sm:px-5">
          <InfoBar />
        </div>
        {/* Mobile: show conversation menu as top section */}
        <div className="md:hidden border-b overflow-x-auto">
          <ConversationMenu domains={domains?.domains} />
        </div>
        <Messenger />
      </div>
    </div>
  );
};

export default ConversationPage;

