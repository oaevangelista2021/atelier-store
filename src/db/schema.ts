// Single schema entry point for the runtime client and Drizzle Kit.

import { relations, sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  real,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const categoryGroup = pgEnum("category_group", [
  "clothing",
  "accessories",
]);

export const categories = pgTable("categories", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  slug: text().notNull().unique(),
  name: text().notNull(),
  group: categoryGroup().notNull(),
});

export const products = pgTable(
  "products",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    slug: text().notNull().unique(),
    categoryId: integer("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    name: text().notNull(),
    description: text().notNull(),
    details: text().array().notNull().default([]),
    priceCents: integer("price_cents").notNull(),
    /** Units available. */
    stock: integer().notNull().default(0),
    isNew: boolean("is_new").notNull().default(false),
    /** Unsplash URL without a query string. */
    imageUrl: text("image_url").notNull(),
    imageAlt: text("image_alt").notNull(),
    /** Where the close-up crop is centred, from 0 to 1. */
    detailFocusX: real("detail_focus_x").notNull().default(0.5),
    detailFocusY: real("detail_focus_y").notNull().default(0.5),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("products_category_id_idx").on(table.categoryId),
    check("products_price_cents_check", sql`${table.priceCents} >= 0`),
    check("products_stock_check", sql`${table.stock} >= 0`),
    check(
      "products_detail_focus_x_check",
      sql`${table.detailFocusX} between 0 and 1`,
    ),
    check(
      "products_detail_focus_y_check",
      sql`${table.detailFocusY} between 0 and 1`,
    ),
  ],
);

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
}));
