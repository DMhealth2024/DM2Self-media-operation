import { NextResponse } from "next/server";
import { getDB, getDbValue, setDbValue } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "edge";

type DbRequestBody = {
  key?: unknown;
  value?: unknown;
};

function isValidDbKey(key: unknown): key is string {
  return typeof key === "string" && /^og-[a-z0-9-]+-v\d+$/i.test(key);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const key = searchParams.get("key");
  if (!isValidDbKey(key)) {
    return NextResponse.json({ success: false, error: "无效的数据键" }, { status: 400 });
  }

  try {
    const db = getDB(request);
    if (!db) {
      return NextResponse.json({ success: false, error: "数据库连接失败" }, { status: 500 });
    }
    const result = await getDbValue(db, key);
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "读取数据库失败";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  let body: DbRequestBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: "请求格式错误" }, { status: 400 });
  }

  if (!isValidDbKey(body.key)) {
    return NextResponse.json({ success: false, error: "无效的数据键" }, { status: 400 });
  }

  try {
    const db = getDB(request);
    if (!db) {
      return NextResponse.json({ success: false, error: "数据库连接失败" }, { status: 500 });
    }
    const value = await setDbValue(db, body.key, body.value ?? null);
    return NextResponse.json({ success: true, key: body.key, value });
  } catch (error) {
    const message = error instanceof Error ? error.message : "写入数据库失败";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}