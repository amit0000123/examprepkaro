import { NextResponse } from "next/server";
import { queryMockTests } from "@/lib/queries";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const data = queryMockTests({
    q: searchParams.get("q") || undefined,
    category: searchParams.get("category") || undefined,
    exam: searchParams.get("exam") || undefined,
    subject: searchParams.get("subject") || undefined,
    topic: searchParams.get("topic") || undefined,
    testType: searchParams.get("testType") || undefined,
    difficulty: searchParams.get("difficulty") || undefined,
    access: (searchParams.get("access") as "all" | "free" | "premium") || "all",
    duration: (searchParams.get("duration") as "all" | "short" | "medium" | "long") || "all",
    sort: (searchParams.get("sort") as "featured" | "recent" | "duration_asc") || "featured",
    page: Number(searchParams.get("page") || "1"),
    limit: Number(searchParams.get("limit") || "18")
  });
  return NextResponse.json(data);
}
