import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { restaurants } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import { getSession } from "@/lib/utils-server"
import { generateId } from "@/lib/utils-server"

// GET /api/restaurants — list all (super-admin) or own restaurant
export async function GET() {
  const session = await getSession()
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const role = (session.user as { role?: string }).role
  let rows
  if (role === "super_admin") {
    rows = await db.select().from(restaurants)
  } else {
    rows = await db.select().from(restaurants).where(eq(restaurants.ownerId, session.user.id))
  }
  return NextResponse.json(rows)
}

// POST /api/restaurants — create a new restaurant
export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const { name, slug, description, address, phone, email, gstNumber, fssaiNumber } = body

  if (!name || !slug) {
    return NextResponse.json({ error: "Name and slug are required" }, { status: 400 })
  }

  const [restaurant] = await db
    .insert(restaurants)
    .values({
      id: generateId(),
      name,
      slug,
      description,
      address,
      phone,
      email,
      gstNumber,
      fssaiNumber,
      ownerId: session.user.id,
    })
    .returning()

  return NextResponse.json(restaurant, { status: 201 })
}
