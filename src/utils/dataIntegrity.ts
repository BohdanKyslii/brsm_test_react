import type { OrderItem } from "../types/order";

export interface IntegrityResult {
  isValid: boolean;
  computedTotal: number;
  storedTotal: number;
  difference: number;
}

export function checkOrderIntegrity(
  items: OrderItem[],
  storedTotal: number,
): IntegrityResult {
  const computedTotal = items.reduce(
    (sum, item) => sum + item.qty * item.price,
    0,
  );
  const difference = Math.abs(computedTotal - storedTotal);
  const isValid = difference === 0;

  if (!isValid && import.meta.env.DEV) {
    console.warn(
      "[DataIntegrity] Total mismatch: " +
        `computed=${computedTotal}, stored=${storedTotal}, ` +
        `diff=${difference}`,
    );
  }

  return { isValid, computedTotal, storedTotal, difference };
}
