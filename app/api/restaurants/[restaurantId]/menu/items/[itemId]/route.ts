import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { menuItems } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import { getSession } from "@/lib/utils-server"

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ restaurantId: string; itemId: string }> }
) {
  const session = await getSession()
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { itemId } = await params
  const body = await req.json()

  const [updated] = await db
    .update(menuItems)
    .set({ ...body, updatedAt: new Date() })
    .where(eq(menuItems.id, itemId))
    .returning()

  return NextResponse.json(updated)
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ restaurantId: string; itemId: string }> }
) {
  const session = await getSession()
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { itemId } = await params
  await db.delete(menuItems).where(eq(menuItems.id, itemId))
  return NextResponse.json({ success: true })
}
