"use client";

import { useState } from "react";

export default function AuthForm() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [error, setError] = useState("");

  async function submit(formData: FormData) {
    setError("");
    const response = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode,
        name: formData.get("name"),
        email: formData.get("email"),
        password: formData.get("password")
      })
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "Could not continue.");
      return;
    }
    window.location.href = "/";
  }

  return (
    <form action={submit} className="sections">
      <div className="actions">
        <button className={mode === "login" ? "primary" : "ghost"} onClick={() => setMode("login")} type="button">Login</button>
        <button className={mode === "signup" ? "primary" : "ghost"} onClick={() => setMode("signup")} type="button">Sign up</button>
      </div>
      {mode === "signup" && <div className="field"><label htmlFor="name">Name</label><input id="name" name="name" required /></div>}
      <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" required type="email" /></div>
      <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" minLength={6} required type="password" /></div>
      {error && <p className="muted">{error}</p>}
      <button className="primary" type="submit">{mode === "login" ? "Login" : "Create account"}</button>
    </form>
  );
}
