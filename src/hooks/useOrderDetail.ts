import { useQuery } from "@tanstack/react-query";
import { getOrderById } from "../services/orderService";

export function useOrderDetail(id: string) {
  return useQuery({
    queryKey: ["orders", id],
    queryFn: () => getOrderById(id),
    enabled: Boolean(id),
  });
}
