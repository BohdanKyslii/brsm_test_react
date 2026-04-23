import { useParams, useNavigate } from "react-router-dom";
import { useOrderDetail } from "../hooks/useOrderDetail";
import { checkOrderIntegrity } from "../utils/dataIntegrity";
import { formatCurrency, formatDate } from "../utils/formatters";
import StatusBadge from "../components/StatusBadge";

function OrderDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: order, isLoading, isError } = useOrderDetail(id);

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-6 animate-pulse">
        <div className="h-5 bg-gray-200 rounded w-24 mb-6" />
        <div className="h-8 bg-gray-200 rounded w-64 mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="h-44 bg-gray-200 rounded-lg" />
          <div className="h-44 bg-gray-200 rounded-lg" />
        </div>
        <div className="h-64 bg-gray-200 rounded-lg" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-6">
        <button
          onClick={() => navigate("/orders")}
          className="mb-4 text-sm text-blue-600 hover:underline"
        >
          &larr; Назад
        </button>
        <p className="text-red-600 font-medium">Замовлення не знайдено</p>
      </div>
    );
  }

  const integrity = checkOrderIntegrity(order.items, order.total);
  const displayTotal = integrity.computedTotal;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <button
        onClick={() => navigate("/orders")}
        className="mb-4 text-sm text-blue-600 hover:underline"
      >
        &larr; Назад до замовлень
      </button>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Замовлення #{order.id}
        </h1>
        <StatusBadge status={order.status} />
      </div>

      {!integrity.isValid && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-300 rounded-lg">
          <p className="text-sm font-semibold text-yellow-800">
            Невідповідність суми
          </p>
          <p className="text-xs text-yellow-700 mt-1">
            Сума товарів ({formatCurrency(integrity.computedTotal)}) не
            збігається з підсумком у замовленні (
            {formatCurrency(integrity.storedTotal)}). Різниця:{" "}
            {formatCurrency(integrity.difference)}. Відображається розрахована
            сума.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-lg border p-4 shadow-sm">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
            Клієнт
          </h2>
          <dl className="space-y-2">
            <div>
              <dt className="text-xs text-gray-400">Ім'я</dt>
              <dd className="text-sm font-medium text-gray-900">
                {order.customer.name}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-gray-400">Email</dt>
              <dd className="text-sm text-gray-900">{order.customer.email}</dd>
            </div>
            <div>
              <dt className="text-xs text-gray-400">Телефон</dt>
              <dd className="text-sm text-gray-900">{order.customer.phone}</dd>
            </div>
            <div>
              <dt className="text-xs text-gray-400">Адреса</dt>
              <dd className="text-sm text-gray-900">
                {order.customer.address}
              </dd>
            </div>
          </dl>
        </div>

        <div className="bg-white rounded-lg border p-4 shadow-sm">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
            Деталі замовлення
          </h2>
          <dl className="space-y-2">
            <div>
              <dt className="text-xs text-gray-400">Дата</dt>
              <dd className="text-sm text-gray-900">
                {formatDate(order.date)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-gray-400">Статус</dt>
              <dd className="mt-0.5">
                <StatusBadge status={order.status} />
              </dd>
            </div>
            <div>
              <dt className="text-xs text-gray-400">Сума</dt>
              <dd className="text-base font-bold text-gray-900">
                {formatCurrency(displayTotal)}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="bg-white rounded-lg border shadow-sm overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Товар
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                Кіл-ть
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                Ціна
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                Сума
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {order.items.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm text-gray-900">
                  {item.title}
                </td>
                <td className="px-4 py-3 text-sm text-gray-600 text-right">
                  {item.qty}
                </td>
                <td className="px-4 py-3 text-sm text-gray-600 text-right">
                  {formatCurrency(item.price)}
                </td>
                <td className="px-4 py-3 text-sm font-medium text-gray-900 text-right">
                  {formatCurrency(item.qty * item.price)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-gray-50 border-t-2 border-gray-200">
            <tr>
              <td
                colSpan={3}
                className="px-4 py-3 text-sm font-semibold text-gray-700 text-right"
              >
                Разом:
              </td>
              <td className="px-4 py-3 text-sm font-bold text-gray-900 text-right">
                {formatCurrency(displayTotal)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

export default OrderDetailPage;
