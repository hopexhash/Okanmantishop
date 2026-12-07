import { relations, sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

/* ───────────── Enums ───────────── */

export const userRole = pgEnum("user_role", ["customer", "staff", "admin"]);
export const productStatus = pgEnum("product_status", ["draft", "active", "archived"]);
/** Temperature class decides which shipping methods may carry a product. */
export const temperatureClass = pgEnum("temperature_class", ["ambient", "chilled", "frozen"]);
export const orderStatus = pgEnum("order_status", [
  "pending",
  "awaiting_payment",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
]);
export const paymentStatus = pgEnum("payment_status", [
  "open",
  "pending",
  "authorized",
  "paid",
  "canceled",
  "expired",
  "failed",
  "refunded",
  "partially_refunded",
]);
export const discountType = pgEnum("discount_type", ["percentage", "fixed", "free_shipping"]);
export const reviewStatus = pgEnum("review_status", ["pending", "approved", "rejected"]);
export const newsletterStatus = pgEnum("newsletter_status", ["subscribed", "unsubscribed"]);

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

/* ───────────── Users & auth ───────────── */

export const users = pgTable(
  "users",
  {
    id: serial("id").primaryKey(),
    email: varchar("email", { length: 320 }).notNull(),
    passwordHash: text("password_hash").notNull(),
    role: userRole("role").notNull().default("customer"),
    firstName: varchar("first_name", { length: 120 }),
    lastName: varchar("last_name", { length: 120 }),
    phone: varchar("phone", { length: 40 }),
    marketingConsent: boolean("marketing_consent").notNull().default(false),
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [uniqueIndex("users_email_idx").on(sql`lower(${t.email})`)],
);

export const sessions = pgTable(
  "sessions",
  {
    /** sha256 of the opaque session token; the raw token only lives in the cookie. */
    id: varchar("id", { length: 64 }).primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: varchar("id", { length: 64 }).primaryKey(), // sha256 of token
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const addresses = pgTable("addresses", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  label: varchar("label", { length: 80 }),
  firstName: varchar("first_name", { length: 120 }).notNull(),
  lastName: varchar("last_name", { length: 120 }).notNull(),
  street: varchar("street", { length: 200 }).notNull(),
  houseNumber: varchar("house_number", { length: 20 }).notNull(),
  postalCode: varchar("postal_code", { length: 20 }).notNull(),
  city: varchar("city", { length: 120 }).notNull(),
  country: varchar("country", { length: 2 }).notNull().default("NL"),
  phone: varchar("phone", { length: 40 }),
  isDefault: boolean("is_default").notNull().default(false),
  ...timestamps,
});

/* ───────────── Catalog ───────────── */

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 160 }).notNull().unique(),
  name: varchar("name", { length: 160 }).notNull(),
  description: text("description"),
  image: text("image"),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  showInNav: boolean("show_in_nav").notNull().default(true),
  seoTitle: varchar("seo_title", { length: 200 }),
  seoDescription: varchar("seo_description", { length: 320 }),
  /** Translations of the text fields: { en: { name, description, ... }, tr: { ... } }. */
  translations: jsonb("translations").$type<Translations>(),
  ...timestamps,
});

/** Per-language overrides of text fields (Dutch is the base). */
export type Translations = Partial<Record<"en" | "tr", Record<string, string>>>;

export type NutritionInfo = {
  per?: string; // e.g. "100 g"
  energyKj?: string;
  energyKcal?: string;
  fat?: string;
  saturatedFat?: string;
  carbohydrates?: string;
  sugars?: string;
  fibre?: string;
  protein?: string;
  salt?: string;
};

export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 180 }).notNull().unique(),
    name: varchar("name", { length: 200 }).notNull(),
    subtitle: varchar("subtitle", { length: 200 }),
    shortDescription: text("short_description"),
    description: text("description"),
    status: productStatus("status").notNull().default("draft"),
    categoryId: integer("category_id").references(() => categories.id, { onDelete: "set null" }),
    /** Price in cents incl. VAT. NULL = not yet set by the administrator (not purchasable). */
    price: integer("price"),
    salePrice: integer("sale_price"),
    vatRate: integer("vat_rate").notNull().default(9), // percent
    sku: varchar("sku", { length: 80 }),
    barcode: varchar("barcode", { length: 80 }),
    weightGrams: integer("weight_grams"),
    packageSize: varchar("package_size", { length: 120 }),
    servings: varchar("servings", { length: 120 }),
    ingredients: text("ingredients"),
    allergens: text("allergens"),
    mayContain: text("may_contain"),
    nutrition: jsonb("nutrition").$type<NutritionInfo>(),
    preparation: text("preparation"),
    storage: text("storage"),
    temperature: temperatureClass("temperature").notNull().default("frozen"),
    trackStock: boolean("track_stock").notNull().default(true),
    stockQuantity: integer("stock_quantity").notNull().default(0),
    lowStockThreshold: integer("low_stock_threshold").notNull().default(5),
    isFeatured: boolean("is_featured").notNull().default(false),
    isBestseller: boolean("is_bestseller").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    tags: text("tags").array().notNull().default(sql`'{}'::text[]`),
    /** Dietary attributes; only set when verified (e.g. "vegetarisch"). */
    dietary: text("dietary").array().notNull().default(sql`'{}'::text[]`),
    /** Lower-cased, diacritic-folded haystack for search. */
    searchText: text("search_text").notNull().default(""),
    /** Admin-only notes: data to verify, source text, etc. Never shown publicly. */
    adminNotes: text("admin_notes"),
    seoTitle: varchar("seo_title", { length: 200 }),
    seoDescription: varchar("seo_description", { length: 320 }),
    translations: jsonb("translations").$type<Translations>(),
    ...timestamps,
  },
  (t) => [index("products_category_idx").on(t.categoryId), index("products_status_idx").on(t.status)],
);

export const productImages = pgTable(
  "product_images",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    alt: varchar("alt", { length: 300 }).notNull().default(""),
    /** Translated alt text: { en: { alt }, tr: { alt } }. Dutch `alt` is the base. */
    translations: jsonb("translations").$type<Translations>(),
    width: integer("width"),
    height: integer("height"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [index("product_images_product_idx").on(t.productId)],
);

export const productVariants = pgTable(
  "product_variants",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 160 }).notNull(), // e.g. "750 g" / "Familieverpakking"
    sku: varchar("sku", { length: 80 }),
    price: integer("price"), // overrides product price when set
    salePrice: integer("sale_price"),
    weightGrams: integer("weight_grams"),
    stockQuantity: integer("stock_quantity").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [index("product_variants_product_idx").on(t.productId)],
);

/* ───────────── Shipping ───────────── */

export const shippingZones = pgTable("shipping_zones", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  countries: text("countries").array().notNull().default(sql`'{}'::text[]`), // ISO-3166 alpha-2
  /** Optional postal-code prefixes that limit the zone (e.g. ["10","11"] for Amsterdam). Empty = whole country. */
  postalPrefixes: text("postal_prefixes").array().notNull().default(sql`'{}'::text[]`),
  isActive: boolean("is_active").notNull().default(true),
  ...timestamps,
});

export const shippingMethods = pgTable("shipping_methods", {
  id: serial("id").primaryKey(),
  zoneId: integer("zone_id")
    .notNull()
    .references(() => shippingZones.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 160 }).notNull(),
  description: text("description"),
  /** Delivery information shown to the customer. Only enter verified information. */
  deliveryInfo: text("delivery_info"),
  price: integer("price").notNull(), // cents incl. VAT
  freeThreshold: integer("free_threshold"), // cents; NULL = never free
  minOrderValue: integer("min_order_value"), // cents
  supportsAmbient: boolean("supports_ambient").notNull().default(true),
  supportsChilled: boolean("supports_chilled").notNull().default(false),
  supportsFrozen: boolean("supports_frozen").notNull().default(false),
  isPickup: boolean("is_pickup").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
});

/** Products that may not be shipped with a given method (product-specific restriction). */
export const shippingRestrictions = pgTable(
  "shipping_restrictions",
  {
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    methodId: integer("method_id")
      .notNull()
      .references(() => shippingMethods.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.productId, t.methodId] })],
);

/* ───────────── Discounts ───────────── */

export const discountCodes = pgTable(
  "discount_codes",
  {
    id: serial("id").primaryKey(),
    code: varchar("code", { length: 60 }).notNull(),
    description: text("description"),
    type: discountType("type").notNull(),
    /** percentage: 1-100; fixed: cents; free_shipping: ignored */
    value: integer("value").notNull().default(0),
    minOrderValue: integer("min_order_value"),
    usageLimit: integer("usage_limit"),
    usageCount: integer("usage_count").notNull().default(0),
    perCustomerLimit: integer("per_customer_limit"),
    startsAt: timestamp("starts_at", { withTimezone: true }),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    isActive: boolean("is_active").notNull().default(true),
    ...timestamps,
  },
  (t) => [uniqueIndex("discount_code_idx").on(sql`upper(${t.code})`)],
);

/* ───────────── Orders & payments ───────────── */

export type OrderAddress = {
  firstName: string;
  lastName: string;
  street: string;
  houseNumber: string;
  postalCode: string;
  city: string;
  country: string;
  phone?: string;
  company?: string;
};

export const orders = pgTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    number: varchar("number", { length: 30 }).notNull().unique(),
    /** Unguessable token used in the customer-facing order URL. */
    accessToken: varchar("access_token", { length: 64 }).notNull().unique(),
    userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
    email: varchar("email", { length: 320 }).notNull(),
    phone: varchar("phone", { length: 40 }),
    status: orderStatus("status").notNull().default("pending"),
    shippingAddress: jsonb("shipping_address").$type<OrderAddress>().notNull(),
    billingAddress: jsonb("billing_address").$type<OrderAddress>().notNull(),
    shippingMethodId: integer("shipping_method_id").references(() => shippingMethods.id, { onDelete: "set null" }),
    shippingMethodName: varchar("shipping_method_name", { length: 160 }),
    discountCodeId: integer("discount_code_id").references(() => discountCodes.id, { onDelete: "set null" }),
    discountCode: varchar("discount_code", { length: 60 }),
    subtotal: integer("subtotal").notNull(), // cents incl. VAT, before discount
    discountTotal: integer("discount_total").notNull().default(0),
    shippingTotal: integer("shipping_total").notNull().default(0),
    vatTotal: integer("vat_total").notNull().default(0),
    total: integer("total").notNull(),
    currency: varchar("currency", { length: 3 }).notNull().default("EUR"),
    customerNote: text("customer_note"),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    stockAdjusted: boolean("stock_adjusted").notNull().default(false),
    confirmationSentAt: timestamp("confirmation_sent_at", { withTimezone: true }),
    trackingCode: varchar("tracking_code", { length: 120 }),
    trackingUrl: text("tracking_url"),
    ...timestamps,
  },
  (t) => [
    index("orders_user_idx").on(t.userId),
    index("orders_status_idx").on(t.status),
    index("orders_created_idx").on(t.createdAt),
  ],
);

export const orderItems = pgTable(
  "order_items",
  {
    id: serial("id").primaryKey(),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: integer("product_id").references(() => products.id, { onDelete: "set null" }),
    variantId: integer("variant_id").references(() => productVariants.id, { onDelete: "set null" }),
    name: varchar("name", { length: 260 }).notNull(),
    sku: varchar("sku", { length: 80 }),
    image: text("image"),
    unitPrice: integer("unit_price").notNull(),
    quantity: integer("quantity").notNull(),
    vatRate: integer("vat_rate").notNull(),
    lineTotal: integer("line_total").notNull(),
  },
  (t) => [index("order_items_order_idx").on(t.orderId)],
);

export const orderEvents = pgTable(
  "order_events",
  {
    id: serial("id").primaryKey(),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    type: varchar("type", { length: 40 }).notNull(), // status_change | note | payment | email | refund
    message: text("message").notNull(),
    isInternal: boolean("is_internal").notNull().default(true),
    authorId: integer("author_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("order_events_order_idx").on(t.orderId)],
);

export const payments = pgTable(
  "payments",
  {
    id: serial("id").primaryKey(),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    provider: varchar("provider", { length: 30 }).notNull().default("mollie"),
    providerPaymentId: varchar("provider_payment_id", { length: 80 }).notNull().unique(),
    status: paymentStatus("status").notNull().default("open"),
    method: varchar("method", { length: 40 }),
    amount: integer("amount").notNull(),
    amountRefunded: integer("amount_refunded").notNull().default(0),
    checkoutUrl: text("checkout_url"),
    raw: jsonb("raw"),
    ...timestamps,
  },
  (t) => [index("payments_order_idx").on(t.orderId)],
);

/* ───────────── Engagement ───────────── */

export const carts = pgTable("carts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).unique(),
  /** Email captured at checkout (abandoned-cart overview). */
  email: varchar("email", { length: 320 }),
  items: jsonb("items").$type<{ productId: number; variantId?: number | null; quantity: number }[]>().notNull(),
  reminderConsent: boolean("reminder_consent").notNull().default(false),
  reminderSentAt: timestamp("reminder_sent_at", { withTimezone: true }),
  convertedOrderId: integer("converted_order_id"),
  token: varchar("token", { length: 64 }).unique(),
  ...timestamps,
});

export const wishlistItems = pgTable(
  "wishlist_items",
  {
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.productId] })],
);

export const reviews = pgTable(
  "reviews",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    orderId: integer("order_id").references(() => orders.id, { onDelete: "set null" }),
    rating: integer("rating").notNull(),
    title: varchar("title", { length: 160 }),
    body: text("body").notNull(),
    authorName: varchar("author_name", { length: 120 }).notNull(),
    status: reviewStatus("status").notNull().default("pending"),
    ...timestamps,
  },
  (t) => [
    index("reviews_product_idx").on(t.productId),
    uniqueIndex("reviews_user_product_idx").on(t.userId, t.productId),
  ],
);

export const newsletterSubscribers = pgTable(
  "newsletter_subscribers",
  {
    id: serial("id").primaryKey(),
    email: varchar("email", { length: 320 }).notNull(),
    name: varchar("name", { length: 120 }),
    status: newsletterStatus("status").notNull().default("subscribed"),
    consentText: text("consent_text").notNull(),
    consentAt: timestamp("consent_at", { withTimezone: true }).notNull().defaultNow(),
    source: varchar("source", { length: 60 }),
    unsubscribeToken: varchar("unsubscribe_token", { length: 64 }).notNull().unique(),
    ...timestamps,
  },
  (t) => [uniqueIndex("newsletter_email_idx").on(sql`lower(${t.email})`)],
);

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 40 }),
  subject: varchar("subject", { length: 200 }),
  message: text("message").notNull(),
  /** "contact" = contact form, "business" = wholesale/business enquiry (/zakelijk). */
  kind: varchar("kind", { length: 20 }).$type<"contact" | "business">().notNull().default("contact"),
  /** Extra structured fields of a business enquiry (company, business type, country, city). */
  details: jsonb("details").$type<Record<string, string>>(),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ───────────── Content & settings ───────────── */

export const settings = pgTable("settings", {
  key: varchar("key", { length: 80 }).primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const contentPages = pgTable("content_pages", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 160 }).notNull().unique(),
  title: varchar("title", { length: 200 }).notNull(),
  intro: text("intro"),
  body: text("body").notNull().default(""), // Markdown subset
  /** Legal drafts are shown with a visible notice until verified by the business. */
  isDraft: boolean("is_draft").notNull().default(false),
  seoTitle: varchar("seo_title", { length: 200 }),
  seoDescription: varchar("seo_description", { length: 320 }),
  translations: jsonb("translations").$type<Translations>(),
  ...timestamps,
});

export const emailLog = pgTable("email_log", {
  id: serial("id").primaryKey(),
  to: varchar("to", { length: 320 }).notNull(),
  subject: varchar("subject", { length: 300 }).notNull(),
  template: varchar("template", { length: 60 }).notNull(),
  status: varchar("status", { length: 20 }).notNull(), // sent | skipped | failed
  error: text("error"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ───────────── Relations ───────────── */

export const categoriesRelations = relations(categories, ({ many }) => ({ products: many(products) }));
export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, { fields: [products.categoryId], references: [categories.id] }),
  images: many(productImages),
  variants: many(productVariants),
  reviews: many(reviews),
}));
export const productImagesRelations = relations(productImages, ({ one }) => ({
  product: one(products, { fields: [productImages.productId], references: [products.id] }),
}));
export const productVariantsRelations = relations(productVariants, ({ one }) => ({
  product: one(products, { fields: [productVariants.productId], references: [products.id] }),
}));
export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, { fields: [orders.userId], references: [users.id] }),
  items: many(orderItems),
  events: many(orderEvents),
  payments: many(payments),
}));
export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
}));
export const orderEventsRelations = relations(orderEvents, ({ one }) => ({
  order: one(orders, { fields: [orderEvents.orderId], references: [orders.id] }),
}));
export const paymentsRelations = relations(payments, ({ one }) => ({
  order: one(orders, { fields: [payments.orderId], references: [orders.id] }),
}));
export const shippingZonesRelations = relations(shippingZones, ({ many }) => ({ methods: many(shippingMethods) }));
export const shippingMethodsRelations = relations(shippingMethods, ({ one }) => ({
  zone: one(shippingZones, { fields: [shippingMethods.zoneId], references: [shippingZones.id] }),
}));
export const usersRelations = relations(users, ({ many }) => ({
  orders: many(orders),
  addresses: many(addresses),
}));
export const reviewsRelations = relations(reviews, ({ one }) => ({
  product: one(products, { fields: [reviews.productId], references: [products.id] }),
  user: one(users, { fields: [reviews.userId], references: [users.id] }),
}));

export type Product = typeof products.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type User = typeof users.$inferSelect;
export type ShippingMethod = typeof shippingMethods.$inferSelect;
export type ShippingZone = typeof shippingZones.$inferSelect;
export type DiscountCode = typeof discountCodes.$inferSelect;
