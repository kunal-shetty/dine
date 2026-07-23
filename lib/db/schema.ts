import { pgTable, text, boolean, timestamp, numeric, integer } from "drizzle-orm/pg-core"

// ─── Better Auth Tables ───────────────────────────────────────────────────────

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("emailVerified").notNull().default(false),
  image: text("image"),
  role: text("role").notNull().default("customer"),
  phone: text("phone"),
  restaurantId: text("restaurantId"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expiresAt").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
  userId: text("userId").notNull().references(() => user.id, { onDelete: "cascade" }),
})

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),
  userId: text("userId").notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
  refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

// ─── App Tables ───────────────────────────────────────────────────────────────

export const restaurants = pgTable("restaurants", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  logoUrl: text("logoUrl"),
  bannerUrl: text("bannerUrl"),
  address: text("address"),
  phone: text("phone"),
  email: text("email"),
  gstNumber: text("gstNumber"),
  fssaiNumber: text("fssaiNumber"),
  isActive: boolean("isActive").notNull().default(true),
  openingTime: text("openingTime").default("08:00"),
  closingTime: text("closingTime").default("22:00"),
  ownerId: text("ownerId").notNull(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const tables = pgTable("tables", {
  id: text("id").primaryKey(),
  restaurantId: text("restaurantId").notNull(),
  tableNumber: text("tableNumber").notNull(),
  capacity: integer("capacity").notNull().default(4),
  qrCode: text("qrCode"),
  isActive: boolean("isActive").notNull().default(true),
  section: text("section"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const categories = pgTable("categories", {
  id: text("id").primaryKey(),
  restaurantId: text("restaurantId").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  imageUrl: text("imageUrl"),
  sortOrder: integer("sortOrder").notNull().default(0),
  isActive: boolean("isActive").notNull().default(true),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const menuItems = pgTable("menu_items", {
  id: text("id").primaryKey(),
  restaurantId: text("restaurantId").notNull(),
  categoryId: text("categoryId").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  imageUrl: text("imageUrl"),
  isVeg: boolean("isVeg").notNull().default(true),
  isAvailable: boolean("isAvailable").notNull().default(true),
  isFeatured: boolean("isFeatured").notNull().default(false),
  preparationTime: integer("preparationTime").default(15),
  calories: integer("calories"),
  allergens: text("allergens"),
  tags: text("tags"),
  sortOrder: integer("sortOrder").notNull().default(0),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const orders = pgTable("orders", {
  id: text("id").primaryKey(),
  orderNumber: text("orderNumber").notNull(),
  restaurantId: text("restaurantId").notNull(),
  tableId: text("tableId"),
  userId: text("userId"),
  customerName: text("customerName"),
  customerPhone: text("customerPhone"),
  status: text("status").notNull().default("pending"),
  orderType: text("orderType").notNull().default("dine-in"),
  subtotal: numeric("subtotal", { precision: 10, scale: 2 }).notNull().default("0"),
  tax: numeric("tax", { precision: 10, scale: 2 }).notNull().default("0"),
  discount: numeric("discount", { precision: 10, scale: 2 }).notNull().default("0"),
  total: numeric("total", { precision: 10, scale: 2 }).notNull().default("0"),
  paymentStatus: text("paymentStatus").notNull().default("pending"),
  paymentMethod: text("paymentMethod"),
  razorpayOrderId: text("razorpayOrderId"),
  razorpayPaymentId: text("razorpayPaymentId"),
  razorpaySignature: text("razorpaySignature"),
  notes: text("notes"),
  kotPrinted: boolean("kotPrinted").notNull().default(false),
  estimatedReadyAt: timestamp("estimatedReadyAt"),
  servedAt: timestamp("servedAt"),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const orderItems = pgTable("order_items", {
  id: text("id").primaryKey(),
  orderId: text("orderId").notNull(),
  menuItemId: text("menuItemId").notNull(),
  name: text("name").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  quantity: integer("quantity").notNull().default(1),
  notes: text("notes"),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})

export const staff = pgTable("staff", {
  id: text("id").primaryKey(),
  userId: text("userId").notNull(),
  restaurantId: text("restaurantId").notNull(),
  role: text("role").notNull().default("waiter"),
  isActive: boolean("isActive").notNull().default(true),
  pin: text("pin"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const notifications = pgTable("notifications", {
  id: text("id").primaryKey(),
  restaurantId: text("restaurantId").notNull(),
  type: text("type").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  orderId: text("orderId"),
  isRead: boolean("isRead").notNull().default(false),
  targetRole: text("targetRole"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})

export const feedback = pgTable("feedback", {
  id: text("id").primaryKey(),
  restaurantId: text("restaurantId").notNull(),
  orderId: text("orderId").notNull(),
  userId: text("userId"),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  foodRating: integer("foodRating"),
  serviceRating: integer("serviceRating"),
  ambienceRating: integer("ambienceRating"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})

export const inventory = pgTable("inventory", {
  id: text("id").primaryKey(),
  restaurantId: text("restaurantId").notNull(),
  name: text("name").notNull(),
  unit: text("unit").notNull().default("kg"),
  quantity: numeric("quantity", { precision: 10, scale: 3 }).notNull().default("0"),
  lowStockThreshold: numeric("lowStockThreshold", { precision: 10, scale: 3 }).default("1"),
  costPerUnit: numeric("costPerUnit", { precision: 10, scale: 2 }),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

// ─── Types ─────────────────────────────────────────────────────────────────────

export type User = typeof user.$inferSelect
export type Restaurant = typeof restaurants.$inferSelect
export type Table = typeof tables.$inferSelect
export type Category = typeof categories.$inferSelect
export type MenuItem = typeof menuItems.$inferSelect
export type Order = typeof orders.$inferSelect
export type OrderItem = typeof orderItems.$inferSelect
export type Staff = typeof staff.$inferSelect
export type Notification = typeof notifications.$inferSelect
export type Feedback = typeof feedback.$inferSelect
export type Inventory = typeof inventory.$inferSelect
