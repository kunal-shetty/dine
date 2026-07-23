import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { orders, orderItems } from "@/lib/db/schema"
import { eq, desc } from "drizzle-orm"
import { getSession, generateId, generateOrderNumber, calcTax } from "@/lib/utils-server"

// GET /api/restaurants/:restaurantId/orders
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ restaurantId: string }> }
) {
  const session = await getSession()
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { restaurantId } = await params
  const { searchParams } = new URL(req.url)
  const status = searchParams.get("status")
  const limit = parseInt(searchParams.get("limit") || "50")

  let query = db
    .select()
    .from(orders)
    .where(eq(orders.restaurantId, restaurantId))
    .orderBy(desc(orders.createdAt))
    .limit(limit)

  const rows = await query

  // Fetch items per order
  const allItems = await Promise.all(
    rows.map((o) =>
      db.select().from(orderItems).where(eq(orderItems.orderId, o.id))
    )
  )

  const result = rows
    .filter((o) => !status || o.status === status)
    .map((o, i) => ({ ...o, items: allItems[i] }))

  return NextResponse.json(result)
}

// POST /api/restaurants/:restaurantId/orders — place a new order
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ restaurantId: string }> }
) {
  const { restaurantId } = await params
  const body = await req.json()
  const { tableId, customerName, customerPhone, orderType, items: cartItems, notes, userId } = body

  if (!cartItems || cartItems.length === 0) {
    return NextResponse.json({ error: "No items in order" }, { status: 400 })
  }

  const subtotal = cartItems.reduce(
    (sum: number, item: { price: number; quantity: number }) => sum + item.price * item.quantity,
    0
  )
  const tax = calcTax(subtotal)
  const total = subtotal + tax
  const orderId = generateId()
  const orderNumber = generateOrderNumber()

  const [order] = await db
    .insert(orders)
    .values({
      id: orderId,
      orderNumber,
      restaurantId,
      tableId,
      userId,
      customerName,
      customerPhone,
      orderType: orderType || "dine-in",
      subtotal: subtotal.toFixed(2),
      tax: tax.toFixed(2),
      total: total.toFixed(2),
      notes,
      status: "pending",
      paymentStatus: "pending",
    })
    .returning()

  const itemRows = cartItems.map((item: { menuItemId: string; name: string; price: number; quantity: number; notes?: string }) => ({
    id: generateId(),
    orderId,
    menuItemId: item.menuItemId,
    name: item.name,
    price: item.price.toFixed(2),
    quantity: item.quantity,
    notes: item.notes || null,
    status: "pending",
  }))

  await db.insert(orderItems).values(itemRows)

  return NextResponse.json({ ...order, items: itemRows }, { status: 201 })
}
