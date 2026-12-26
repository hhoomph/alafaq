import { NextResponse } from "next/server"
import { getFlipbookIssues } from "@/lib/flipbook"

export async function GET() {
  try {
    const issues = await getFlipbookIssues()
    return NextResponse.json({ issues })
  } catch (error) {
    console.error("Error fetching issues:", error)
    return NextResponse.json({ error: "Failed to fetch issues" }, { status: 500 })
  }
}
