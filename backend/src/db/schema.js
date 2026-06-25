import {
  pgTable,
  serial,
  varchar,
  text,
  numeric,
  timestamp,
  index,
} from "drizzle-orm/pg-core";
import { desc } from "drizzle-orm";

export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description").notNull(),
    price: numeric("price", { precision: 10, scale: 2 }).notNull(),
    category: varchar("category", { length: 100 }).notNull(),
    imageUrl: varchar("image_url", { length: 512 }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    // For browsing all products newest-first (no category filter)
    index("idx_products_created_at_id").on(desc(table.createdAt), desc(table.id)),
    // For category-filtered browsing
    index("idx_products_category_created_at_id").on(
      table.category,
      desc(table.createdAt),
      desc(table.id),
    ),
  ]
);
