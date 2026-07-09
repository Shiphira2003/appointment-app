import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { Service } from "@/types";

export const useDomainServices = (domainId: string | undefined) => {
  return useQuery<{ services: Service[] }>({
    queryKey: ["domain-services", domainId],
    queryFn: () => apiFetch<{ services: Service[] }>(`/business/${domainId}/services`),
    enabled: !!domainId,
    staleTime: 60_000,
  });
};
