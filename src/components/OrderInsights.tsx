import type { Order } from "../types/order";
import { formatCurrency } from "../utils/formatters";

interface OrderInsightsProps {
  orders: Order[];
}

function OrderInsights({ orders }: OrderInsightsProps) {
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const avgOrderValue =
    orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0;
  const activeOrders = orders.filter(
    (o) => o.status !== "delivered" && o.status !== "cancelled",
  ).length;
  const deliveredOrders = orders.filter((o) => o.status === "delivered").length;

  const cards = [
    {
      title: "Загальна сума",
      value: formatCurrency(totalRevenue),
      accent: "border-l-blue-500",
    },
    {
      title: "Середній чек",
      value: formatCurrency(avgOrderValue),
      accent: "border-l-purple-500",
    },
    {
      title: "Активних замовлень",
      value: String(activeOrders),
      accent: "border-l-amber-500",
    },
    {
      title: "Доставлено",
      value: String(deliveredOrders),
      accent: "border-l-green-500",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4 mb-6">
      {cards.map((card) => (
        <div
          key={card.title}
          className={`bg-white p-4 rounded-lg border border-l-4 shadow-sm ${card.accent}`}
        >
          <p className="text-xs text-gray-500 mb-1">{card.title}</p>
          <p className="text-xl font-bold text-gray-900">{card.value}</p>
        </div>
      ))}
    </div>
  );
}

export default OrderInsights;
