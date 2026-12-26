import { NextResponse } from "next/server"
import { getFlipbookIssueById } from "@/lib/flipbook"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const issue = await getFlipbookIssueById(id)
    if (!issue) {
      return NextResponse.json({ error: "Issue not found" }, { status: 404 })
    }
    return NextResponse.json({ issue, totalPages: issue.totalPages })
  } catch (error) {
    console.error("Error fetching issue:", error)
    return NextResponse.json({ error: "Failed to fetch issue" }, { status: 500 })
  }
}
