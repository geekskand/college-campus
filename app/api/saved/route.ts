import { NextResponse } from "next/server";
import { saveCollege, unsaveCollege } from "@/lib/data";

export async function POST(request: Request) {
  const { collegeId } = await request.json();
  const result = await saveCollege(Number(collegeId));
  return NextResponse.json(result, { status: result.status });
}

export async function DELETE(request: Request) {
  const { collegeId } = await request.json();
  const result = await unsaveCollege(Number(collegeId));
  return NextResponse.json(result, { status: result.status });
}
