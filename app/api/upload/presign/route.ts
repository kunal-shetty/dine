import { NextRequest, NextResponse } from "next/server"
import { getPresignedUploadUrl, getS3Key } from "@/lib/s3"
import { getSession } from "@/lib/utils-server"

// POST /api/upload/presign — returns a pre-signed S3 PUT URL
export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { filename, contentType, folder } = await req.json()
  if (!filename || !contentType) {
    return NextResponse.json({ error: "filename and contentType required" }, { status: 400 })
  }

  const key = getS3Key(folder || "uploads", filename)
  const presignedUrl = await getPresignedUploadUrl(key, contentType)
  const publicUrl = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION || "ap-south-1"}.amazonaws.com/${key}`

  return NextResponse.json({ presignedUrl, publicUrl, key })
}
