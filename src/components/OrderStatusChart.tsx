import type { Order, OrderStatus } from "../types/order";

interface OrderStatusChartProps {
  orders: Order[];
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  new: "Нові",
  processing: "В обробці",
  shipped: "Відправлено",
  delivered: "Доставлено",
  cancelled: "Скасовано",
};

const STATUS_COLORS: Record<OrderStatus, string> = {
  new: "bg-blue-500",
  processing: "bg-amber-500",
  shipped: "bg-purple-500",
  delivered: "bg-green-500",
  cancelled: "bg-red-400",
};

const STATUSES: OrderStatus[] = [
  "new",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

function OrderStatusChart({ orders }: OrderStatusChartProps) {
  const counts = STATUSES.reduce(
    (acc, status) => {
      acc[status] = orders.filter((o) => o.status === status).length;
      return acc;
    },
    {} as Record<OrderStatus, number>,
  );

  const max = Math.max(...Object.values(counts), 1);

  return (
    <div className="bg-white p-4 rounded-lg border shadow-sm">
      <h3 className="text-xs font-semibold text-gray-500 uppercase mb-3">
        Розподіл за статусами
      </h3>
      <div className="space-y-2">
        {STATUSES.map((status) => (
          <div key={status} className="flex items-center gap-2">
            <span className="text-xs text-gray-600 w-24 shrink-0">
              {STATUS_LABELS[status]}
            </span>
            <div className="flex-1 bg-gray-100 rounded-full h-3">
              <div
                className={`h-3 rounded-full ${STATUS_COLORS[status]}`}
                style={{
                  width: `${(counts[status] / max) * 100}%`,
                }}
              />
            </div>
            <span className="text-xs font-semibold text-gray-700 w-4 text-right">
              {counts[status]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default OrderStatusChart;
