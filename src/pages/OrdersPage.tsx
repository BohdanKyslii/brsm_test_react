import { useOrders } from "../hooks/useOrders";
import { useOrdersFilter } from "../hooks/useOrdersFilter";
import type { OrderStatus } from "../types/order";
import OrderInsights from "../components/OrderInsights";
import OrderStatusChart from "../components/OrderStatusChart";
import OrdersTable from "../components/OrdersTable";
import SkeletonLoader from "../components/ui/SkeletonLoader";

const STATUS_OPTIONS: { value: OrderStatus | ""; label: string }[] = [
  { value: "", label: "Всі статуси" },
  { value: "new", label: "Нові" },
  { value: "processing", label: "В обробці" },
  { value: "shipped", label: "Відправлено" },
  { value: "delivered", label: "Доставлено" },
  { value: "cancelled", label: "Скасовано" },
];

function OrdersPage() {
  const { data: orders, isLoading, isError } = useOrders();
  const {
    filters,
    paginated,
    totalPages,
    totalCount,
    setSearch,
    setStatus,
    toggleSort,
    setPage,
  } = useOrdersFilter(orders);

  if (isError) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-600 font-medium">
          Помилка завантаження замовлень
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Замовлення</h1>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 mb-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-20 bg-gray-200 rounded-lg animate-pulse"
            />
          ))}
        </div>
      ) : (
        <OrderInsights orders={orders ?? []} />
      )}

      <div className="flex flex-col sm:flex-row sm:items-start gap-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Пошук за ID або клієнтом..."
            value={filters.search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-64 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={filters.status}
            onChange={(e) => setStatus(e.target.value as OrderStatus | "")}
            className="w-40 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        {!isLoading && orders && <OrderStatusChart orders={orders} />}
      </div>

      {isLoading ? (
        <SkeletonLoader rows={10} />
      ) : paginated.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border">
          <p className="text-gray-500">Замовлень не знайдено</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-500 mb-2">
            Знайдено: {totalCount}{" "}
            {totalCount === 1 ? "замовлення" : "замовлень"}
          </p>
          <OrdersTable
            orders={paginated}
            sortField={filters.sortField}
            sortDirection={filters.sortDirection}
            onSort={toggleSort}
          />
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-4 flex-wrap">
              <button
                onClick={() => setPage(filters.page - 1)}
                disabled={filters.page === 1}
                className="px-3 py-1 text-sm border rounded hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Назад
              </button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`px-3 py-1 text-sm border rounded ${
                    filters.page === i + 1
                      ? "bg-blue-600 text-white border-blue-600"
                      : "hover:bg-gray-50"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                onClick={() => setPage(filters.page + 1)}
                disabled={filters.page === totalPages}
                className="px-3 py-1 text-sm border rounded hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Вперед
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default OrdersPage;
