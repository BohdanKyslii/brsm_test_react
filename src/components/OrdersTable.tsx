import { useNavigate } from "react-router-dom";
import type { Order } from "../types/order";
import type { SortField, SortDirection } from "../hooks/useOrdersFilter";
import StatusBadge from "./StatusBadge";
import { formatCurrency, formatShortDate } from "../utils/formatters";

interface OrdersTableProps {
  orders: Order[];
  sortField: SortField;
  sortDirection: SortDirection;
  onSort: (field: SortField) => void;
}

interface SortIconProps {
  active: boolean;
  direction: SortDirection;
}

function SortIcon({ active, direction }: SortIconProps) {
  if (!active) {
    return <span className="text-gray-300 ml-1 text-xs">↕</span>;
  }
  return (
    <span className="text-blue-600 ml-1 text-xs">
      {direction === "asc" ? "↑" : "↓"}
    </span>
  );
}

function OrdersTable({
  orders,
  sortField,
  sortDirection,
  onSort,
}: OrdersTableProps) {
  const navigate = useNavigate();

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
      <table className="min-w-full divide-y divide-gray-200 bg-white">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Order ID
            </th>
            <th
              className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
              onClick={() => onSort("date")}
            >
              Дата
              <SortIcon
                active={sortField === "date"}
                direction={sortDirection}
              />
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Клієнт
            </th>
            <th
              className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
              onClick={() => onSort("total")}
            >
              Сума
              <SortIcon
                active={sortField === "total"}
                direction={sortDirection}
              />
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Статус
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {orders.map((order) => (
            <tr
              key={order.id}
              className="hover:bg-blue-50 cursor-pointer transition-colors"
              onClick={() => navigate(`/orders/${order.id}`)}
            >
              <td className="px-4 py-3 text-sm font-medium text-blue-600">
                #{order.id}
              </td>
              <td className="px-4 py-3 text-sm text-gray-600">
                {formatShortDate(order.date)}
              </td>
              <td className="px-4 py-3 text-sm text-gray-900">
                {order.customerName}
              </td>
              <td className="px-4 py-3 text-sm font-medium text-gray-900">
                {formatCurrency(order.total)}
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={order.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default OrdersTable;
