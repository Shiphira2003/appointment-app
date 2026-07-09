import InfoBar from "@/components/infobar";
import DarkModetoggle from "@/components/settings/dark-mode";
import ChangePassword from "@/components/settings/change-password";
import React from "react";

export const dynamic = "force-dynamic";

type Props = {};

const SettingsPage = (props: Props) => {
  return (
    <>
      <InfoBar />
      <div className="overflow-y-auto w-full chat-window flex-1 h-0 flex flex-col gap-10">
        <DarkModetoggle />
        <ChangePassword />
      </div>
    </>
  );
};

export default SettingsPage;
