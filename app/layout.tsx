import type { Metadata } from "next";
import Link from "next/link";
import { FaBalanceScale, FaHeart, FaSearch, FaUserGraduate } from "react-icons/fa";
import { PiCompassRoseFill } from "react-icons/pi";
import { currentUser } from "@/lib/data";
import "./globals.css";

export const metadata: Metadata = {
  title: "Campus Compass",
  description: "College discovery and decision-making platform"
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();

  return (
    <html lang="en">
      <body>
        <div className="shell">
          <header className="topbar">
            <Link className="brand" href="/">
              <span className="brand-mark"><PiCompassRoseFill size={22} /></span>
              <span>Campus Compass</span>
            </Link>
            <nav className="nav">
              <Link href="/"><FaSearch /> Explore</Link>
              <Link href="/compare"><FaBalanceScale /> Compare</Link>
              <Link href="/predictor">Predictor</Link>
              <Link href="/saved"><FaHeart /> Saved</Link>
              <Link href={user ? "/saved" : "/login"}><FaUserGraduate /> {user ? user.name : "Login"}</Link>
            </nav>
          </header>
          <main className="main">{children}</main>
        </div>
      </body>
    </html>
  );
}
