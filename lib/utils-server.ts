import { auth } from "@/lib/auth"
import { headers } from "next/headers"

export async function getSession() {
  return auth.api.getSession({ headers: await headers() })
}

export async function getUserId(): Promise<string> {
  const session = await getSession()
  if (!session?.user) throw new Error("Unauthorized")
  return session.user.id
}

export async function requireRole(allowedRoles: string[]) {
  const session = await getSession()
  if (!session?.user) throw new Error("Unauthorized")
  const role = (session.user as { role?: string }).role ?? "customer"
  if (!allowedRoles.includes(role)) throw new Error("Forbidden")
  return session.user
}

export function generateId(): string {
  return crypto.randomUUID()
}

export function generateOrderNumber(): string {
  const prefix = "ORD"
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = Math.random().toString(36).substring(2, 5).toUpperCase()
  return `${prefix}-${timestamp}-${random}`
}

export function calcTax(subtotal: number, taxRate = 0.05): number {
  return Math.round(subtotal * taxRate * 100) / 100
}
