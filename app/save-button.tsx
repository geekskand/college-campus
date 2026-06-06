"use client";

import { useState } from "react";

export default function SaveButton({ id, saved, children }: { id: number; saved: boolean; children: React.ReactNode }) {
  const [isSaved, setSaved] = useState(saved);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    const response = await fetch("/api/saved", {
      method: isSaved ? "DELETE" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ collegeId: id })
    });
    setBusy(false);
    if (response.status === 401) {
      window.location.href = "/login";
      return;
    }
    if (response.ok) setSaved(!isSaved);
  }

  return (
    <button className={isSaved ? "primary" : "ghost"} disabled={busy} onClick={toggle} type="button">
      {children} {isSaved ? "Saved" : ""}
    </button>
  );
}
