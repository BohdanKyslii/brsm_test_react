# PROJECT_OVERVIEW.md — Опис реалізації Orders Dashboard

Документ описує всі створені файли, їх призначення, реалізовані функції та використані принципи.

---

## Структура створених файлів

```
src/
├── types/
│   └── order.ts
├── utils/
│   ├── dataIntegrity.ts
│   └── formatters.ts
├── services/
│   └── orderService.ts
├── hooks/
│   ├── useOrders.ts
│   ├── useOrderDetail.ts
│   └── useOrdersFilter.ts
├── components/
│   ├── ui/
│   │   └── SkeletonLoader.tsx
│   ├── Header.tsx
│   ├── StatusBadge.tsx
│   ├── OrderInsights.tsx
│   ├── OrderStatusChart.tsx
│   └── OrdersTable.tsx
├── pages/
│   ├── OrdersPage.tsx
│   └── OrderDetailPage.tsx
└── App.tsx  ← оновлено

public/
├── logo_brsm.png
└── data/
    ├── orders.json
    └── orderDetails.json
```

---

## 1. Типи — `src/types/order.ts`

### Призначення
Централізоване місце для всіх TypeScript-інтерфейсів та типів, пов'язаних із замовленнями.
Відповідно до архітектури проекту всі типи зберігаються в `src/types/`.

### Що визначено

| Тип / Інтерфейс | Опис |
|-----------------|------|
| `OrderStatus` | Union type: `'new' \| 'processing' \| 'shipped' \| 'delivered' \| 'cancelled'` |
| `Order` | Структура одного запису зі списку замовлень (`id`, `date`, `customerName`, `total`, `status`) |
| `OrderItem` | Один товар у замовленні (`id`, `title`, `qty`, `price`) |
| `OrderCustomer` | Дані клієнта (`name`, `email`, `phone`, `address`) |
| `OrderDetail` | Повна деталізація замовлення — поєднує `OrderCustomer`, `OrderItem[]` та базові поля |

### Принципи
- **Single source of truth** — всі типи в одному файлі, імпортуються звідси по всьому проекту.
- `interface` — для об'єктів (як вимагає AGENTS_GLOBAL.md).
- `type` — для union (OrderStatus).
- Заборона `any` — всі поля явно типізовані.

---

## 2. Утиліти — `src/utils/dataIntegrity.ts`

### Призначення
Перевірка цілісності даних замовлення: чи відповідає сума товарів (qty × price)
полю `total` у JSON.

### Що визначено

```ts
interface IntegrityResult {
  isValid: boolean;       // чи збігаються суми
  computedTotal: number;  // обчислена сума з товарів
  storedTotal: number;    // значення поля total у JSON
  difference: number;     // абсолютна різниця
}

function checkOrderIntegrity(items, storedTotal): IntegrityResult
```

### Логіка роботи
1. Обчислює `computedTotal = Σ (item.qty × item.price)`.
2. Порівнює з `storedTotal`.
3. Якщо є розбіжність і це dev-середовище (`import.meta.env.DEV`) —
   виводить `console.warn` з деталями.
4. Повертає результат для відображення в UI.

### Виявлена проблема в даних
**Замовлення #10001:**
- Товари: 1×1299 + 1×1899 + 2×1071 = **5 340 ₴**
- Поле `total` у JSON: **7 340 ₴**
- Різниця: **2 000 ₴** — явна помилка в даних

**Замовлення #10002:**
- Товари: 1×3450 + 1×2999 + 3×2000 = **12 449 ₴**
- Поле `total`: **12 450 ₴**
- Різниця: **1 ₴** — незначне округлення

### Принципи
- **Defensive programming** — перевірка даних перед відображенням.
- **Trust the details** — для відображення використовується обчислена сума (деталі
  товарів надійніші за підсумкове поле).
- Консольні попередження тільки в `DEV` режимі, не в production.

---

## 3. Утиліти — `src/utils/formatters.ts`

### Призначення
Форматування даних для відображення в UI. Бізнес-логіка форматування
винесена з компонентів у утиліти (вимога AGENTS_GLOBAL.md).

### Що визначено

| Функція | Опис | Приклад |
|---------|------|---------|
| `formatCurrency(amount)` | Форматує число як гривні (UAH) | `5340` → `5 340 ₴` |
| `formatDate(dateString)` | Повна дата + час, локаль `uk-UA` | `2026-01-02T09:15:00Z` → `2 січня 2026 р., 09:15` |
| `formatShortDate(dateString)` | Коротка дата без часу | `2026-01-02T09:15:00Z` → `2 січ. 2026 р.` |

### Принципи
- **`Intl` API** — використовується вбудований браузерний API для локалізації
  (не зовнішні бібліотеки).
- **Pure functions** — без сайд-ефектів, легко тестуються.
- Локаль `uk-UA` — відповідає цільовій аудиторії (українські замовлення).

---

## 4. Сервіс — `src/services/orderService.ts`

### Призначення
API-шар для отримання даних. Ізолює логіку fetch від компонентів і хуків.
Симулює REST API з локальних JSON-файлів.

### Що визначено

```ts
getOrders(): Promise<Order[]>
// GET /data/orders.json — повертає список замовлень

getOrderById(id: string): Promise<OrderDetail>
// GET /data/orderDetails.json → фільтрує по id
// Кидає Error якщо замовлення не знайдено
```

### Принципи
- **Separation of concerns** — fetch-логіка відокремлена від React-компонентів.
- **Mock API** — JSON-файли в `public/data/` симулюють реальні API-ендпоїнти
  (`GET /orders`, `GET /orders/:id`).
- Явна обробка помилок: перевірка `res.ok`, `throw new Error` при 404.
- Явна типізація через `as Promise<Order[]>` та `as OrderDetail[]` —
  без `any`.

---

## 5. Хук — `src/hooks/useOrders.ts`

### Призначення
React Query хук для отримання списку всіх замовлень.

### Реалізація
```ts
useQuery({
  queryKey: ['orders'],
  queryFn: getOrders,
})
```

### Принципи
- **TanStack Query** — кешування, автоматичний retry, стани `isLoading`/`isError`.
- `queryKey: ['orders']` — унікальний ключ кешу для інвалідації.
- Хук повертає всі стандартні поля Query: `data`, `isLoading`, `isError`.

---

## 6. Хук — `src/hooks/useOrderDetail.ts`

### Призначення
React Query хук для отримання деталей одного замовлення за `id`.

### Реалізація
```ts
useQuery({
  queryKey: ['orders', id],
  queryFn: () => getOrderById(id),
  enabled: Boolean(id),  // не виконує запит якщо id пустий
})
```

### Принципи
- `queryKey: ['orders', id]` — окремий кеш для кожного замовлення.
- `enabled: Boolean(id)` — **conditional query** запобігає зайвим запитам
  при пустому `id`.
- Автоматичне кешування: повторний перехід на сторінку деталей не робить
  новий fetch.

---

## 7. Хук — `src/hooks/useOrdersFilter.ts`

### Призначення
Кастомний хук, що інкапсулює всю логіку фільтрації, сортування та пагінації
списку замовлень. Бізнес-логіка винесена з компонента в хук.

### Стан (`FilterState`)
```ts
{
  search: string,          // текстовий пошук (id або customerName)
  status: OrderStatus | '', // фільтр по статусу
  sortField: 'date' | 'total',   // поле сортування
  sortDirection: 'asc' | 'desc', // напрямок
  page: number,            // поточна сторінка
}
```

### Що повертає хук

| Поле | Тип | Опис |
|------|-----|------|
| `filters` | `FilterState` | Поточний стан фільтрів |
| `paginated` | `Order[]` | Результат після фільтрації + сортування + зрізу сторінки |
| `totalPages` | `number` | Кількість сторінок |
| `totalCount` | `number` | Кількість відфільтрованих записів |
| `setSearch` | `fn` | Встановити пошуковий запит (скидає сторінку на 1) |
| `setStatus` | `fn` | Встановити фільтр статусу (скидає сторінку на 1) |
| `toggleSort` | `fn` | Перемкнути поле/напрямок сортування |
| `setPage` | `fn` | Перейти на сторінку |

### Принципи
- **`useMemo`** — `filtered` обчислюється тільки при зміні `orders` або `filters`,
  не при кожному рендері.
- **Immutability** — `[...orders]` перед сортуванням (sort мутує масив).
- **Page reset** — при зміні фільтрів/сортування сторінка скидається до 1
  щоб уникнути "порожньої" сторінки.
- `PAGE_SIZE = 10` — константа для клієнтської пагінації.

---

## 8. Компонент — `src/components/ui/SkeletonLoader.tsx`

### Призначення
Компонент завантаження у вигляді "скелету" таблиці. Показується поки
дані ще не прийшли з API. Забезпечує кращий UX ніж простий `Loading...`.

### Props
```ts
interface SkeletonLoaderProps {
  rows?: number; // кількість рядків-заглушок, default = 5
}
```

### Принципи
- **CSS animation** `animate-pulse` (Tailwind) — плавне мерехтіння.
- Візуально імітує структуру рядка таблиці (5 блоків різної ширини).
- Переконфігурований через `rows` prop.

---

## 9. Компонент — `src/components/Header.tsx`

### Призначення
Глобальна шапка додатку. Відображається на всіх сторінках.
Містить логотип BRSM та навігацію.

### Що містить
- Логотип `/logo_brsm.png` (з `public/`) з fallback через `onError`
  (якщо файл не знайдено — зображення приховується).
- Назва "Orders Dashboard".
- Навігаційне посилання на `/orders`.

### Принципи
- `<Link>` з React Router — SPA навігація без перезавантаження сторінки.
- Graceful degradation — `onError` на img приховує зображення замість
  відображення зламаного іконки.

---

## 10. Компонент — `src/components/StatusBadge.tsx`

### Призначення
Бейдж (кольоровий ярлик) для відображення статусу замовлення.
Перевикористовується на обох сторінках (список і деталі).

### Конфігурація статусів

| Status | Колір | Мітка |
|--------|-------|-------|
| `new` | Синій | Нове |
| `processing` | Бурштиновий | В обробці |
| `shipped` | Фіолетовий | Відправлено |
| `delivered` | Зелений | Доставлено |
| `cancelled` | Червоний | Скасовано |

### Принципи
- **Config object pattern** — `STATUS_CONFIG` з `Record<OrderStatus, ...>` замість
  `switch/if-else`. Легко розширювати нові статуси.
- TypeScript `Record<OrderStatus, ...>` гарантує, що всі статуси мають конфігурацію
  (compile-time exhaustiveness check).

---

## 11. Компонент — `src/components/OrderInsights.tsx`

### Призначення
Бонусна функція: 4 картки зі статистикою на сторінці списку замовлень.
Дає швидкий огляд бізнес-показників.

### Метрики

| Картка | Обчислення |
|--------|-----------|
| Загальна сума | `Σ order.total` |
| Середній чек | `Σ total / count` (округлено) |
| Активних замовлень | замовлення зі статусом не `delivered` і не `cancelled` |
| Доставлено | замовлення зі статусом `delivered` |

### Принципи
- Вся логіка обчислень всередині компонента (прості агрегації).
- **Data-driven rendering** — масив `cards` визначає що рендерити,
  без дублювання JSX для кожної картки.
- Адаптивна сітка: `grid-cols-2` на mobile, `grid-cols-4` на desktop.

---

## 12. Компонент — `src/components/OrderStatusChart.tsx`

### Призначення
Бонусна функція: горизонтальний bar chart розподілу замовлень за статусами.
Реалізований без зовнішніх бібліотек (Recharts/Chart.js) — чисто CSS + Tailwind.

### Логіка
1. Підраховує кількість замовлень для кожного статусу.
2. Знаходить максимум для нормалізації (ширина 100% = максимальна кількість).
3. Рендерить рядок для кожного статусу: назва + прогрес-бар + число.

### Принципи
- **No extra dependencies** — проста візуалізація не вимагає важкої бібліотеки.
- CSS `width` + inline `style` для динамічних значень ширини.
- `transition-all` для плавної анімації при фільтрації.

---

## 13. Компонент — `src/components/OrdersTable.tsx`

### Призначення
Таблиця списку замовлень з підтримкою сортування та навігацією по рядках.
Ключовий компонент сторінки `/orders`.

### Props
```ts
interface OrdersTableProps {
  orders: Order[];
  sortField: SortField;
  sortDirection: SortDirection;
  onSort: (field: SortField) => void;
}
```

### Колонки

| Колонка | Поле | Сортування |
|---------|------|-----------|
| Order ID | `id` | — |
| Дата | `date` | ✅ кліком |
| Клієнт | `customerName` | — |
| Сума | `total` | ✅ кліком |
| Статус | `status` | — |

### Внутрішній компонент `SortIcon`
Показує `↕` (неактивний), `↑` (asc) або `↓` (desc) в заголовку колонки.

### Принципи
- **Presentational component** — таблиця тільки відображає дані і сигналізує
  події через `onSort`. Логіка сортування — у `useOrdersFilter`.
- `onClick` на рядку → `navigate('/orders/:id')` — клік по рядку відкриває деталі.
- `hover:bg-blue-50` — візуальний feedback при наведенні.
- `overflow-x-auto` — горизонтальний скрол на малих екранах.

---

## 14. Сторінка — `src/pages/OrdersPage.tsx`

### Призначення
Головна сторінка дашборду (`/orders`). Об'єднує всі компоненти списку замовлень.

### Структура сторінки
```
OrdersPage
├── <h1> Замовлення
├── <OrderInsights />         ← статистика (бонус)
├── <div> filters row
│   ├── <input> search
│   ├── <select> status
│   └── <OrderStatusChart />  ← chart (бонус)
├── <SkeletonLoader />         ← при isLoading
│   або "Замовлень не знайдено" ← при empty
│   або:
│   ├── "Знайдено: N замовлень"
│   ├── <OrdersTable />
│   └── pagination buttons
└── error state               ← при isError
```

### Стани UI

| Стан | Відображення |
|------|-------------|
| Завантаження | Skeleton інсайти + `<SkeletonLoader rows={10}>` |
| Помилка | Повідомлення про помилку |
| Порожній результат | "Замовлень не знайдено" |
| Успіх | Таблиця + пагінація |

### Принципи
- **Composition pattern** — сторінка складається з переиспользовуваних компонентів.
- Стан фільтрів передається вниз через props, логіка — в `useOrdersFilter`.
- `orders ?? []` — безпечний fallback при `undefined` (поки дані завантажуються).

---

## 15. Сторінка — `src/pages/OrderDetailPage.tsx`

### Призначення
Сторінка деталей замовлення (`/orders/:id`). Показує повну інформацію про
конкретне замовлення.

### Структура сторінки
```
OrderDetailPage
├── "← Назад до замовлень" button
├── <h1> Замовлення #ID + <StatusBadge />
├── [!] DataIntegrity Warning  ← тільки якщо є невідповідність
├── grid 2 cols:
│   ├── Картка "Клієнт" (name, email, phone, address)
│   └── Картка "Деталі замовлення" (date, status, total)
└── Таблиця товарів (title, qty, price, subtotal) + tfoot "Разом"
```

### Data Integrity Warning
Якщо `checkOrderIntegrity` повертає `isValid: false`:
- Відображається жовтий блок попередження.
- Показуються: обчислена сума, збережена сума, різниця.
- В таблиці та картці відображається **обчислена** сума (з товарів).

### Стани UI

| Стан | Відображення |
|------|-------------|
| Завантаження | Skeleton-макет сторінки (animate-pulse) |
| Помилка / не знайдено | Повідомлення + кнопка "Назад" |
| Успіх | Повна деталізація |

### Принципи
- `useParams<{ id: string }>()` — типізоване отримання параметра маршруту.
- Кнопка "Назад" → `navigate('/orders')` (а не `navigate(-1)`) — коректна робота
  при прямому переході за URL.
- `tfoot` з підсумком — семантично правильна HTML-таблиця.

---

## 16. Роутинг — `src/App.tsx` (оновлено)

### Зміни від початкового файлу
Додано нові маршрути, Header та redirect з `/` на `/orders`.

```tsx
<Route path="/"          → <Navigate to="/orders" replace />
<Route path="/orders"    → <OrdersPage />
<Route path="/orders/:id"→ <OrderDetailPage />
<Route path="*"          → <NotFoundPage />   ← без змін
```

### Принципи
- `<Navigate replace>` — redirect без додавання в history stack.
- Глобальний `<Header />` винесений у `App` — відображається на всіх сторінках.
- `<main>` обгортає `<Routes>` для семантичної HTML-розмітки.

---

## Публічні файли — `public/`

| Файл | Джерело | Призначення |
|------|---------|-------------|
| `public/logo_brsm.png` | `task_description/images/logo_brsm.png` | Логотип в шапці |
| `public/data/orders.json` | `task_description/images/orders.json` | Mock GET /orders |
| `public/data/orderDetails.json` | `task_description/images/orderDetails.json` | Mock GET /orders/:id |

Файли в `public/` доступні через `fetch('/data/orders.json')` без import.
Vite копіює їх у корінь при build.

---

## Архітектурні принципи проекту

### Layered Architecture
```
UI (pages/components)
    ↓ викликає
Hooks (useQuery, custom hooks)
    ↓ викликає
Services (fetch functions)
    ↓ читає
Data (public/data/*.json)
```

### Separation of Concerns
- **Pages** — лише компонування, ніякої бізнес-логіки.
- **Hooks** — стан, фільтрація, взаємодія з React Query.
- **Services** — мережеві запити.
- **Utils** — чисті функції (без стану, без React).
- **Types** — контракти між шарами.

### React Query (TanStack Query v5)
- `useQuery` замість `useEffect + useState` для серверного стану.
- Автоматичне кешування, retry, stale-while-revalidate.
- `queryKey` — унікальний ідентифікатор кешу.

### TypeScript Strict Mode
- `strict: true` + `noUnusedLocals` + `noUnusedParameters`.
- `import type` для type-only імпортів (`verbatimModuleSyntax`).
- Заборона `any` — `unknown` або конкретні типи.

### Tailwind CSS v4
- Utility-first підхід — стилі прямо в JSX.
- Responsive: `grid-cols-2 md:grid-cols-4`, `flex-col sm:flex-row`.
- Без кастомних CSS-файлів — тільки Tailwind утиліти.

---

## Перевірки якості

```bash
npm run build   # TypeScript компіляція — ✅ без помилок
npm run lint    # ESLint — ✅ без помилок
npm run format  # Prettier — ✅ застосовано (80 символів, single quotes)
```
