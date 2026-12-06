import fs from "fs/promises";
import path from "path";
import { Product } from "@/types";
import { getAdminClient, isSupabaseConfigured, DEMO_PRODUCTS } from "./supabase";

const DATA_FILE_PATH = path.join(process.cwd(), "data", "products.json");
const DELETED_FILE_PATH = path.join(process.cwd(), "data", "deleted_ids.json");

/**
 * Reads blacklisted/permanently deleted product IDs
 */
export async function getDeletedIds(): Promise<Set<string>> {
  try {
    const raw = await fs.readFile(DELETED_FILE_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed);
    }
  } catch (err) {
    try {
      await fs.mkdir(path.dirname(DELETED_FILE_PATH), { recursive: true });
      await fs.writeFile(DELETED_FILE_PATH, "[]", "utf-8");
    } catch (_) {}
  }
  return new Set();
}

/**
 * Saves deleted product IDs
 */
export async function saveDeletedId(id: string): Promise<void> {
  const current = await getDeletedIds();
  current.add(id);
  await fs.mkdir(path.dirname(DELETED_FILE_PATH), { recursive: true });
  await fs.writeFile(DELETED_FILE_PATH, JSON.stringify(Array.from(current), null, 2), "utf-8");
}

/**
 * Reads products from local JSON store
 */
export async function getLocalProducts(): Promise<Product[]> {
  try {
    const raw = await fs.readFile(DATA_FILE_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (err) {
    try {
      await fs.mkdir(path.dirname(DATA_FILE_PATH), { recursive: true });
      await fs.writeFile(DATA_FILE_PATH, JSON.stringify(DEMO_PRODUCTS, null, 2));
      return DEMO_PRODUCTS;
    } catch (writeErr) {
      console.warn("[ProductsStore] Could not write default products.json:", writeErr);
    }
  }
  return DEMO_PRODUCTS;
}

/**
 * Saves products array to local JSON store
 */
export async function saveLocalProducts(products: Product[]): Promise<void> {
  await fs.mkdir(path.dirname(DATA_FILE_PATH), { recursive: true });
  await fs.writeFile(DATA_FILE_PATH, JSON.stringify(products, null, 2), "utf-8");
}

/**
 * READ ALL: Fetches products with strict local-admin priority and deleted ID filtering
 */
export async function getAllProducts(onlyActive = false): Promise<Product[]> {
  const localProducts = await getLocalProducts();
  const deletedIds = await getDeletedIds();
  // Map local products for quick lookup and local authority
  const localMap = new Map<string, Product>();
  for (const lp of localProducts) {
    if (!deletedIds.has(lp.id)) {
      localMap.set(lp.id, lp);
    }
  }

  const resultProducts: Product[] = [];
  const processedIds = new Set<string>();

  if (isSupabaseConfigured()) {
  try {
    const supabase = getAdminClient();
    const { data: dbProducts, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && dbProducts && dbProducts.length > 0) {
      for (const p of dbProducts) {
        // Skip any product that was deleted by admin
        if (deletedIds.has(p.id)) continue;

        // If product was edited/deactivated locally in admin, local state takes authority
        const localOverride = localMap.get(p.id);
        const resolvedProduct: Product = localOverride
          ? {
              ...localOverride,
              category: localOverride.category || p.category || p.tags?.[0] || "Software Aplikasi",
            }
          : {
              ...p,
              category: p.category || p.tags?.[0] || "Software Aplikasi",
            };

        if (!onlyActive || resolvedProduct.is_active) {
          resultProducts.push(resolvedProduct);
          processedIds.add(p.id);
        }
      }
    }
  } catch (err) {
    console.warn("[ProductsStore] Supabase query notice:", err);
  }
  }

  // Include any local products that are not in DB or if DB was offline/empty
  for (const lp of localProducts) {
    if (!deletedIds.has(lp.id) && !processedIds.has(lp.id)) {
      if (!onlyActive || lp.is_active) {
        resultProducts.push(lp);
      }
    }
  }

  return resultProducts;
}

/**
 * READ ONE: Finds product by ID or Slug
 */
export async function getProductById(id: string): Promise<Product | null> {
  const all = await getAllProducts(false);
  return all.find((p) => p.id === id || p.slug === id) || null;
}

/**
 * CREATE: Inserts a new software product
 */
export async function createProduct(input: {
  title: string;
  description: string;
  price: number;
  category: string;
  drive_file_id: string;
  thumbnail_url?: string;
}): Promise<Product> {
  const newId = `prod_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const cleanSlug =
    input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "") + `-${Date.now().toString().slice(-4)}`;

  const newProduct: Product = {
    id: newId,
    title: input.title.trim(),
    slug: cleanSlug,
    description: input.description.trim(),
    price: input.price,
    category: input.category || "Kasir & Retail",
    drive_file_id: input.drive_file_id.trim(),
    thumbnail_url:
      input.thumbnail_url ||
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
    is_active: true,
    created_at: new Date().toISOString(),
  };

  // 1. Persist locally first
  const currentProducts = await getLocalProducts();
  const updatedProducts = [newProduct, ...currentProducts];
  await saveLocalProducts(updatedProducts);

  // 2. Sync to Supabase in background
  if (isSupabaseConfigured()) {
  const supabase = getAdminClient();
  try {
    const { error: insertError } = await supabase.from("products").insert({
      id: newProduct.id,
      title: newProduct.title,
      slug: newProduct.slug,
      description: newProduct.description,
      price: newProduct.price,
      category: newProduct.category,
      drive_file_id: newProduct.drive_file_id,
      thumbnail_url: newProduct.thumbnail_url,
      is_active: true,
    });

    if (insertError) {
      if (insertError.code === "PGRST204") {
        await supabase.from("products").insert({
          id: newProduct.id,
          title: newProduct.title,
          slug: newProduct.slug,
          description: newProduct.description,
          price: newProduct.price,
          tags: [newProduct.category],
          drive_file_id: newProduct.drive_file_id,
          thumbnail_url: newProduct.thumbnail_url,
          is_active: true,
        });
      } else {
        console.warn("[ProductsStore] Supabase insert warning:", insertError.message);
      }
    }
  } catch (err: any) {
    console.warn("[ProductsStore] Supabase sync exception:", err.message);
  }
  }

  return newProduct;
}

/**
 * UPDATE: Modifies existing product
 */
export async function updateProduct(
  id: string,
  updates: Partial<Omit<Product, "id">>
): Promise<Product | null> {
  const currentProducts = await getLocalProducts();
  let targetIndex = currentProducts.findIndex((p) => p.id === id);

  if (targetIndex === -1) {
    const all = await getAllProducts(false);
    const existing = all.find((p) => p.id === id);
    if (!existing) return null;
    currentProducts.push(existing);
    targetIndex = currentProducts.length - 1;
  }

  const updatedProduct: Product = {
    ...currentProducts[targetIndex],
    ...updates,
  };

  currentProducts[targetIndex] = updatedProduct;
  await saveLocalProducts(currentProducts);

  // Sync to Supabase
  if (isSupabaseConfigured()) {
  const supabase = getAdminClient();
  try {
    const payload: Record<string, any> = { ...updates };
    const { error: updateErr } = await supabase.from("products").update(payload).eq("id", id);

    if (updateErr && updateErr.code === "PGRST204" && updates.category) {
      delete payload.category;
      payload.tags = [updates.category];
      await supabase.from("products").update(payload).eq("id", id);
    }
  } catch (err: any) {
    console.warn("[ProductsStore] Supabase update notice:", err.message);
  }
  }

  return updatedProduct;
}

/**
 * DELETE: Permanently deletes product or soft-deletes
 */
export async function deleteProduct(id: string, permanent = false): Promise<boolean> {
  if (permanent) {
    // Record ID in deleted_ids so it is NEVER returned by Supabase or local
    await saveDeletedId(id);
  }

  const currentProducts = await getLocalProducts();

  let nextProducts: Product[];
  if (permanent) {
    nextProducts = currentProducts.filter((p) => p.id !== id);
  } else {
    nextProducts = currentProducts.map((p) => (p.id === id ? { ...p, is_active: false } : p));
  }

  await saveLocalProducts(nextProducts);

  // Sync to Supabase
  if (isSupabaseConfigured()) {
  const supabase = getAdminClient();
  try {
    if (permanent) {
      await supabase.from("products").delete().eq("id", id);
    } else {
      await supabase.from("products").update({ is_active: false }).eq("id", id);
    }
  } catch (err: any) {
    console.warn("[ProductsStore] Supabase delete notice:", err.message);
  }
  }

  return true;
}
