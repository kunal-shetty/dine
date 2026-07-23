import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { orders, orderItems } from "@/lib/db/schema"
import { eq, and } from "drizzle-orm"
import { getSession } from "@/lib/utils-server"

// GET /api/restaurants/:restaurantId/orders/:orderId
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ restaurantId: string; orderId: string }> }
) {
  const { orderId } = await params
  const [order] = await db.select().from(orders).where(eq(orders.id, orderId))
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 })
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId))
  return NextResponse.json({ ...order, items })
}

// PATCH /api/restaurants/:restaurantId/orders/:orderId — update status
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ restaurantId: string; orderId: string }> }
) {
  const session = await getSession()
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { orderId } = await params
  const body = await req.json()

  const updateData: Record<string, unknown> = { ...body, updatedAt: new Date() }
  if (body.status === "served") updateData.servedAt = new Date()
  if (body.status === "completed") updateData.completedAt = new Date()

  const [updated] = await db
    .update(orders)
    .set(updateData)
    .where(eq(orders.id, orderId))
    .returning()

  return NextResponse.json(updated)
}
