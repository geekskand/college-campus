import { NextRequest, NextResponse } from "next/server";
import { currentUser, getUser, updateUser } from "@/lib/data";

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(getUser(user.id));
}

export async function PATCH(req: NextRequest) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  updateUser(user.id, body);
  return NextResponse.json({ ok: true });
}