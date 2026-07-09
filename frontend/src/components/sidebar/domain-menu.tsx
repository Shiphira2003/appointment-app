"use client";
import { useDomain } from "@/hooks/sidebar/use-domain";
import { cn } from "@/lib/utils";
import React from "react";
import AppDrawer from "../drawer";
import { Plus } from "lucide-react";
import { Loader } from "../loader";
import FormGenerator from "../forms/form-generator";
import UploadButton from "../upload-button";
import { Button } from "../ui/button";
import Link from "next/link";
import Image from "next/image";

type Props = {
  min?: boolean;
  domains:
    | {
        id: string;
        name: string;
        icon: string | null;
      }[]
    | null
    | undefined;
};

const DomainMenu = ({ domains, min }: Props) => {
  const { register, onAddDomain, loading, errors, isDomain } = useDomain();

  return (
    <div className={cn("flex flex-col gap-3", min ? "mt-6" : "mt-3")}>
      <div className="flex justify-between w-full items-center">
        {!min && <p className="text-xs text-gray-500">BUSINESS / DOMAIN</p>}
        <AppDrawer
          description="add your business name or domain to integrate your chatbot"
          title="Add your business"
          onOpen={
            <div className="cursor-pointer text-gray-500 rounded-full border-2">
              <Plus />
            </div>
          }
        >
          <Loader loading={loading}>
            <form
              className="mt-3 w-6/12 flex flex-col gap-3"
              onSubmit={onAddDomain}
            >
              <FormGenerator
                inputType="input"
                register={register}
                label="Business Name / Domain"
                name="domain"
                errors={errors}
                placeholder="My Bakery or mydomain.com"
                type="text"
              />
              <UploadButton
                register={register}
                label="Upload Icon"
                errors={errors}
              />
              <Button type="submit" className="w-full">
                Add Business
              </Button>
            </form>
          </Loader>
        </AppDrawer>
      </div>
      <div className="flex flex-col gap-1 text-ironside font-medium">
        {domains &&
          domains.map((domain) => {
            const domainSlug = domain.name.includes(".")
              ? domain.name.split(".")[0]
              : domain.name;
            const isActive = decodeURIComponent(isDomain || "") === domainSlug;
            return (
              <Link
                href={`/settings/${encodeURIComponent(domainSlug)}`}
                key={domain.id}
                className={cn(
                  "flex gap-3 hover:bg-white rounded-full justify-center transition duration-100 ease-in-out cursor-pointer ",
                  !min ? "p-2" : "py-2",
                  isActive && "bg-white"
                )}
              >
                {domain.icon && domain.icon !== "default-icon" ? (
                  <Image
                    src={`https://ucarecdn.com/${domain.icon}/`}
                    alt="logo"
                    width={20}
                    height={20}
                  />
                ) : (
                  <div className="w-5 h-5 rounded-full bg-orange-100 dark:bg-orange-950/40 flex items-center justify-center text-[10px] font-bold text-orange-600 dark:text-orange-400 shrink-0">
                    {domain.name[0]?.toUpperCase()}
                  </div>
                )}
                {!min && <p className="text-sm">{domain.name}</p>}
              </Link>
            );
          })}
      </div>
    </div>
  );
};

export default DomainMenu;
