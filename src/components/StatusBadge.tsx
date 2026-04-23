import type { OrderStatus } from "../types/order";

interface StatusBadgeProps {
  status: OrderStatus;
}

const STATUS_CONFIG: Record<OrderStatus, { label: string; className: string }> =
  {
    new: {
      label: "Нове",
      className: "bg-blue-100 text-blue-800",
    },
    processing: {
      label: "В обробці",
      className: "bg-amber-100 text-amber-800",
    },
    shipped: {
      label: "Відправлено",
      className: "bg-purple-100 text-purple-800",
    },
    delivered: {
      label: "Доставлено",
      className: "bg-green-100 text-green-800",
    },
    cancelled: {
      label: "Скасовано",
      className: "bg-red-100 text-red-800",
    },
  };

function StatusBadge({ status }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.className}`}
    >
      {config.label}
    </span>
  );
}

export default StatusBadge;
