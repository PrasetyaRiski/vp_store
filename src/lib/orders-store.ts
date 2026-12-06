import fs from "fs/promises";
import path from "path";
import { Order, OrderStatus } from "@/types";
import { getAdminClient, isSupabaseConfigured } from "./supabase";
import { getAllProducts } from "./products-store";

const ORDERS_FILE_PATH = path.join(process.cwd(), "data", "orders.json");
const DELETED_ORDERS_FILE_PATH = path.join(process.cwd(), "data", "deleted_order_ids.json");

// In-memory serialized write queue to prevent concurrent file write race conditions
let writeQueue = Promise.resolve();

function enqueueWrite<T>(task: () => Promise<T>): Promise<T> {
  const result = writeQueue.then(task, task);
  writeQueue = result.then(() => {}, () => {});
  return result;
}

/**
 * Reads blacklisted/permanently deleted order IDs
 */
export async function getDeletedOrderIds(): Promise<Set<string>> {
  try {
    const raw = await fs.readFile(DELETED_ORDERS_FILE_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed);
    }
  } catch (err) {
    try {
      await fs.mkdir(path.dirname(DELETED_ORDERS_FILE_PATH), { recursive: true });
      await fs.writeFile(DELETED_ORDERS_FILE_PATH, "[]", "utf-8");
    } catch (_) {}
  }
  return new Set();
}

/**
 * Saves a deleted order ID to the permanent blacklist
 */
export async function saveDeletedOrderId(id: string): Promise<void> {
  const current = await getDeletedOrderIds();
  current.add(id);
  await fs.mkdir(path.dirname(DELETED_ORDERS_FILE_PATH), { recursive: true });
  await fs.writeFile(
    DELETED_ORDERS_FILE_PATH,
    JSON.stringify(Array.from(current), null, 2),
    "utf-8"
  );
}

/**
 * Reads orders from local JSON store
 */
export async function getLocalOrders(): Promise<Order[]> {
  try {
    const raw = await fs.readFile(ORDERS_FILE_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch (err) {
    try {
      await fs.mkdir(path.dirname(ORDERS_FILE_PATH), { recursive: true });
      await fs.writeFile(ORDERS_FILE_PATH, "[]", "utf-8");
    } catch (_) {}
  }
  return [];
}

/**
 * Saves orders array to local JSON store (serialized)
 */
export async function saveLocalOrders(orders: Order[]): Promise<void> {
  return enqueueWrite(async () => {
    await fs.mkdir(path.dirname(ORDERS_FILE_PATH), { recursive: true });
    await fs.writeFile(ORDERS_FILE_PATH, JSON.stringify(orders, null, 2), "utf-8");
  });
}

/**
 * Creates and persists a new local order (serialized)
 */
export async function createLocalOrder(input: {
  id?: string;
  mayar_invoice_id: string;
  product_id: string;
  buyer_email: string;
  amount: number;
  status?: OrderStatus;
  drive_access_granted?: boolean;
}): Promise<Order> {
  return enqueueWrite(async () => {
    const orders = await getLocalOrders();
    const newOrder: Order = {
      id: input.id || `ord_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      mayar_invoice_id: input.mayar_invoice_id,
      product_id: input.product_id,
      buyer_email: input.buyer_email,
      amount: input.amount,
      status: input.status || "PENDING",
      drive_access_granted: Boolean(input.drive_access_granted),
      created_at: new Date().toISOString(),
    };

    orders.unshift(newOrder);
    await fs.mkdir(path.dirname(ORDERS_FILE_PATH), { recursive: true });
    await fs.writeFile(ORDERS_FILE_PATH, JSON.stringify(orders, null, 2), "utf-8");
    return newOrder;
  });
}

/**
 * Finds an order by ID from local store
 */
export async function getLocalOrderById(id: string): Promise<Order | null> {
  const orders = await getLocalOrders();
  return orders.find((o) => o.id === id || o.mayar_invoice_id === id) || null;
}

/**
 * Updates status of a local order (serialized)
 */
export async function updateLocalOrder(
  id: string,
  updates: Partial<Order>
): Promise<Order | null> {
  return enqueueWrite(async () => {
    const orders = await getLocalOrders();
    const idx = orders.findIndex((o) => o.id === id || o.mayar_invoice_id === id);
    if (idx === -1) return null;

    orders[idx] = {
      ...orders[idx],
      ...updates,
    };

    await fs.mkdir(path.dirname(ORDERS_FILE_PATH), { recursive: true });
    await fs.writeFile(ORDERS_FILE_PATH, JSON.stringify(orders, null, 2), "utf-8");
    return orders[idx];
  });
}

/**
 * Permanently deletes an order from local store and marks ID as deleted
 */
export async function deleteLocalOrder(id: string): Promise<boolean> {
  await saveDeletedOrderId(id);

  return enqueueWrite(async () => {
    const orders = await getLocalOrders();
    const initialLen = orders.length;
    const remaining = orders.filter((o) => o.id !== id && o.mayar_invoice_id !== id);

    await fs.mkdir(path.dirname(ORDERS_FILE_PATH), { recursive: true });
    await fs.writeFile(ORDERS_FILE_PATH, JSON.stringify(remaining, null, 2), "utf-8");
    return remaining.length < initialLen;
  });
}

/**
 * Fetches combined orders (Supabase + Local JSON store), enriched with product info
 */
export async function getUnifiedOrders(): Promise<Order[]> {
  const localOrders = await getLocalOrders();
  const deletedOrderIds = await getDeletedOrderIds();
  const allProducts = await getAllProducts(false);
  const productMap = new Map(allProducts.map((p) => [p.id, p]));

  const orderMap = new Map<string, Order>();

  // 1. Fetch from Supabase
  if (isSupabaseConfigured()) {
  try {
    const supabase = getAdminClient();
    const { data: dbOrders, error } = await supabase
      .from("orders")
      .select("*, products (*)")
      .order("created_at", { ascending: false });

    if (!error && dbOrders) {
      for (const dbo of dbOrders) {
        if (deletedOrderIds.has(dbo.id)) continue;
        const prod = dbo.products || productMap.get(dbo.product_id) || undefined;
        orderMap.set(dbo.id, {
          ...dbo,
          product: prod,
          products: prod,
        });
      }
    }
  } catch (err) {
    console.warn("[OrdersStore] Supabase fetch notice:", err);
  }
  }

  // 2. Overlay / Merge local orders (Local orders guarantee inclusion)
  for (const lo of localOrders) {
    if (deletedOrderIds.has(lo.id)) continue;
    const prod = productMap.get(lo.product_id) || undefined;
    const existing = orderMap.get(lo.id);
    if (!existing) {
      orderMap.set(lo.id, {
        ...lo,
        product: prod,
        products: prod,
      });
    } else {
      orderMap.set(lo.id, {
        ...existing,
        ...lo,
        product: prod || existing.product,
        products: prod || existing.products,
      });
    }
  }

  return Array.from(orderMap.values()).sort(
    (a, b) =>
      (new Date(b.created_at).getTime() || 0) - (new Date(a.created_at).getTime() || 0)
  );
}
