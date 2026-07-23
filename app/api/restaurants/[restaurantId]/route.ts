import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { restaurants } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import { getSession } from "@/lib/utils-server"

export async function GET(_req: NextRequest, { params }: { params: Promise<{ restaurantId: string }> }) {
  const { restaurantId } = await params
  const [row] = await db.select().from(restaurants).where(eq(restaurants.id, restaurantId))
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(row)
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ restaurantId: string }> }) {
  const session = await getSession()
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { restaurantId } = await params
  const body = await req.json()

  const [updated] = await db
    .update(restaurants)
    .set({ ...body, updatedAt: new Date() })
    .where(eq(restaurants.id, restaurantId))
    .returning()

  return NextResponse.json(updated)
}
