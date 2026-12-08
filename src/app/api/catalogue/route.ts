import { NextResponse } from "next/server";
import { getCompositionsPage } from "@/lib/wordpress";

const PAGE_SIZE = 30;

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const page = Number(params.get("page") || 1);
  const rawCategory = params.get("category");
  const categoryId = rawCategory ? Number(rawCategory) : undefined;
  const search = (params.get("search") || "").trim();

  if (!Number.isInteger(page) || page < 1 || (rawCategory && (!Number.isInteger(categoryId) || Number(categoryId) < 1))) {
    return NextResponse.json({ error: "Invalid catalogue query." }, { status: 400 });
  }

  try {
    const result = await getCompositionsPage({ page, perPage: PAGE_SIZE, categoryId, search });
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "WordPress catalogue unavailable." }, { status: 502 });
  }
}
