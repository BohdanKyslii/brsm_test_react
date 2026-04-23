import { useState, useMemo } from "react";
import type { Order, OrderStatus } from "../types/order";

export type SortField = "date" | "total";
export type SortDirection = "asc" | "desc";

export interface FilterState {
  search: string;
  status: OrderStatus | "";
  sortField: SortField;
  sortDirection: SortDirection;
  page: number;
}

const PAGE_SIZE = 10;

export function useOrdersFilter(orders: Order[] = []) {
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    status: "",
    sortField: "date",
    sortDirection: "desc",
    page: 1,
  });

  const filtered = useMemo(() => {
    let result = [...orders];

    if (filters.search) {
      const query = filters.search.toLowerCase();
      result = result.filter(
        (o) =>
          o.id.toLowerCase().includes(query) ||
          o.customerName.toLowerCase().includes(query),
      );
    }

    if (filters.status) {
      result = result.filter((o) => o.status === filters.status);
    }

    result.sort((a, b) => {
      const aVal =
        filters.sortField === "date" ? new Date(a.date).getTime() : a.total;
      const bVal =
        filters.sortField === "date" ? new Date(b.date).getTime() : b.total;
      return filters.sortDirection === "asc" ? aVal - bVal : bVal - aVal;
    });

    return result;
  }, [orders, filters]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice(
    (filters.page - 1) * PAGE_SIZE,
    filters.page * PAGE_SIZE,
  );

  function setSearch(search: string) {
    setFilters((f) => ({ ...f, search, page: 1 }));
  }

  function setStatus(status: OrderStatus | "") {
    setFilters((f) => ({ ...f, status, page: 1 }));
  }

  function toggleSort(field: SortField) {
    setFilters((f) => ({
      ...f,
      sortField: field,
      sortDirection:
        f.sortField === field && f.sortDirection === "asc" ? "desc" : "asc",
      page: 1,
    }));
  }

  function setPage(page: number) {
    setFilters((f) => ({ ...f, page }));
  }

  return {
    filters,
    paginated,
    totalPages,
    totalCount: filtered.length,
    setSearch,
    setStatus,
    toggleSort,
    setPage,
  };
}
