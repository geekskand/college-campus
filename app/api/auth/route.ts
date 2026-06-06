import { NextResponse } from "next/server";
import { createSession, clearSession, createUser, findUserByEmail, verifyPassword } from "@/lib/data";

export async function POST(request: Request) {
  const body = await request.json();
  const mode = String(body.mode ?? "login");
  const email = String(body.email ?? "");
  const password = String(body.password ?? "");
  const name = String(body.name ?? "Student");

  if (mode === "logout") {
    await clearSession();
    return NextResponse.json({ ok: true });
  }

  if (!email || password.length < 6) {
    return NextResponse.json(
      { error: "Enter an email and a 6+ character password." },
      { status: 400 }
    );
  }

  try {
    let user: { id: number; name: string; email: string };

    if (mode === "signup") {
      user = createUser(name, email, password);
    } else {
      const existing = findUserByEmail(email);
      if (!existing || !verifyPassword(password, existing.password_hash)) {
        return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
      }
      user = existing;
    }

    await createSession(user.id, user.name, user.email);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "That email is already registered." },
      { status: 409 }
    );
  }
}