import { db } from "../db/client.js";
import { products } from "../db/schema.js";
import { eq, desc, count, and, or, lt } from "drizzle-orm";

export const VALID_CATEGORIES = [
    "Electronics",
    "Clothing",
    "Home & Garden",
    "Sports & Outdoors",
    "Books",
    "Toys & Games",
    "Health & Beauty",
    "Automotive",
    "Food & Grocery",
    "Jewelry",
];

function serializeProduct(product) {
    return {
        id: product.id,
        name: product.name,
        description: product.description,
        price: product.price,
        category: product.category,
        imageUrl: product.imageUrl,
        createdAt: product.createdAt,
    };
}

function normalizeInsertRows(productsPayload) {
    return productsPayload.map((product) => ({
        name: product.name,
        description: product.description,
        price: typeof product.price === "string" ? product.price : String(product.price),
        category: product.category,
        imageUrl: product.imageUrl ?? null,
        createdAt: product.createdAt ? new Date(product.createdAt) : new Date(),
    }));
}

function parseCursor(cursor) {
    if (!cursor) return null;

    const decoded = decodeURIComponent(cursor);
    const [createdAtString, idString] = decoded.split("|");

    if (!createdAtString || !idString) return null;

    const createdAt = new Date(createdAtString);
    const id = Number(idString);

    if (Number.isNaN(id) || isNaN(createdAt.getTime())) return null;
    return { createdAt, id };
}

function encodeCursor(product) {
    return encodeURIComponent(`${product.createdAt.toISOString()}|${product.id}`);
}

export async function fetchProducts({ cursor = null, limit = 20, category }) {
    const parsedCursor = parseCursor(cursor);
    const cursorClause = parsedCursor
        ? or(
              lt(products.createdAt, parsedCursor.createdAt),
              and(
                  eq(products.createdAt, parsedCursor.createdAt),
                  lt(products.id, parsedCursor.id),
              ),
          )
        : undefined;

    const filters = [];
    if (category) filters.push(eq(products.category, category));
    if (cursorClause) filters.push(cursorClause);
    const whereClause = filters.length ? and(...filters) : undefined;

    const [countResult, rows] = await Promise.all([
        db.select({ total: count() }).from(products).where(category ? eq(products.category, category) : undefined),
        db
            .select()
            .from(products)
            .where(whereClause)
            .orderBy(desc(products.createdAt), desc(products.id))
            .limit(limit + 1),
    ]);

    const totalCount = Number(countResult[0]?.total ?? 0);
    const pageRows = rows.slice(0, limit);
    const hasNextPage = rows.length > limit;
    const nextCursor = hasNextPage ? encodeCursor(pageRows[pageRows.length - 1]) : null;

    return {
        data: pageRows.map(serializeProduct),
        pagination: {
            nextCursor,
            hasNextPage,
            totalCount,
            limit,
        },
    };
}

export function getCategories() {
    return VALID_CATEGORIES;
}

export async function bulkInsertProducts(productsPayload) {
    const rows = normalizeInsertRows(productsPayload);
    await db.insert(products).values(rows);
    return rows.length;
}

export async function bulkUpdateProducts(items) {
    let updated = 0;
    await db.transaction(async (tx) => {
        for (const item of items) {
            const setObj = {};
            if (item.name !== undefined) setObj.name = item.name;
            if (item.description !== undefined) setObj.description = item.description;
            if (item.price !== undefined) setObj.price = typeof item.price === "string" ? item.price : String(item.price);
            if (item.category !== undefined) setObj.category = item.category;
            if (item.imageUrl !== undefined) setObj.imageUrl = item.imageUrl;

            if (Object.keys(setObj).length === 0) continue;
            await tx.update(products).set(setObj).where(eq(products.id, item.id));
            updated += 1;
        }
    });
    return updated;
}

export function getHealthStatus() {
    return { status: "ok", timestamp: new Date().toISOString() };
}
