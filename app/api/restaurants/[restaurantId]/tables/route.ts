import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { tables } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import { getSession } from "@/lib/utils-server"
import { generateId } from "@/lib/utils-server"

export async function GET(_req: NextRequest, { params }: { params: Promise<{ restaurantId: string }> }) {
  const { restaurantId } = await params
  const rows = await db.select().from(tables).where(eq(tables.restaurantId, restaurantId))
  return NextResponse.json(rows)
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ restaurantId: string }> }) {
  const session = await getSession()
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { restaurantId } = await params
  const body = await req.json()

  const [table] = await db
    .insert(tables)
    .values({ id: generateId(), restaurantId, ...body })
    .returning()

  return NextResponse.json(table, { status: 201 })
}
