import Database from "better-sqlite3";
import { mkdirSync } from "fs";
import path from "path";
import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { colleges } from "./collegesdata";

// ── Types ──────────────────────────────────────────────────────────────────

export type College = {
  id: number;
  slug: string;
  name: string;
  city: string;
  state: string;
  type: string;
  fees: number;
  rating: number;
  placement: number;
  overview: string;
  exams: string;
  cutoff: number;
  image_query: string;
  image_url: string | null;
  image_updated_at: number | null;
};

export type UserProfile = {
  id: number;
  name: string;
  email: string;
  bio: string | null;
  phone: string | null;
  city: string | null;
  state: string | null;
  target_exam: string | null;
  target_year: number | null;
  budget: number | null;
  avatar_url: string | null;
  created_at: number | null;
};

// ── DB setup ───────────────────────────────────────────────────────────────

const dbDir = path.join(process.cwd(), "data");
const dbPath = path.join(dbDir, "collegehub.db");
mkdirSync(dbDir, { recursive: true });

const db = new Database(dbPath);
db.pragma("journal_mode = WAL");

// ── JWT ────────────────────────────────────────────────────────────────────

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET ?? "change-this-in-production-use-env"
);
const COOKIE_NAME = "ch_token";
const TOKEN_TTL = 60 * 60 * 24 * 14; // 14 days

async function signToken(payload: { id: number; name: string; email: string }) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${TOKEN_TTL}s`)
    .sign(JWT_SECRET);
}

async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as { id: number; name: string; email: string };
  } catch {
    return null;
  }
}

// ── Init ───────────────────────────────────────────────────────────────────

function init() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS colleges (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      type TEXT NOT NULL,
      fees INTEGER NOT NULL,
      rating REAL NOT NULL,
      placement INTEGER NOT NULL,
      overview TEXT NOT NULL,
      exams TEXT NOT NULL,
      cutoff INTEGER NOT NULL,
      image_query TEXT NOT NULL DEFAULT '',
      image_url TEXT,
      image_updated_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      bio TEXT,
      phone TEXT,
      city TEXT,
      state TEXT,
      target_exam TEXT,
      target_year INTEGER,
      budget INTEGER,
      avatar_url TEXT,
      created_at INTEGER DEFAULT (unixepoch())
    );

    CREATE TABLE IF NOT EXISTS saved_colleges (
      user_id INTEGER NOT NULL,
      college_id INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      PRIMARY KEY(user_id, college_id)
    );
  `);

  // ── Seed colleges ──────────────────────────────────────────────────────
  const count = db.prepare("SELECT COUNT(*) as count FROM colleges").get() as { count: number };
  if (count.count === 0) {
    const insert = db.prepare(
      "INSERT INTO colleges (slug, name, city, state, type, fees, rating, placement, overview, exams, cutoff, image_query) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    );
    db.transaction(() => colleges.forEach((c) => insert.run(...c)))();
  }

  // ── Migrate colleges columns ───────────────────────────────────────────
  const collegeCols = new Set(
    (db.prepare("PRAGMA table_info(colleges)").all() as { name: string }[]).map((c) => c.name)
  );
  if (!collegeCols.has("image_query"))
    db.prepare("ALTER TABLE colleges ADD COLUMN image_query TEXT NOT NULL DEFAULT ''").run();
  if (!collegeCols.has("image_url"))
    db.prepare("ALTER TABLE colleges ADD COLUMN image_url TEXT").run();
  if (!collegeCols.has("image_updated_at"))
    db.prepare("ALTER TABLE colleges ADD COLUMN image_updated_at INTEGER").run();

  // ── Migrate users columns ──────────────────────────────────────────────
  const userCols = new Set(
    (db.prepare("PRAGMA table_info(users)").all() as { name: string }[]).map((c) => c.name)
  );
  const userMigrations: [string, string][] = [
    ["bio", "TEXT"],
    ["phone", "TEXT"],
    ["city", "TEXT"],
    ["state", "TEXT"],
    ["target_exam", "TEXT"],
    ["target_year", "INTEGER"],
    ["budget", "INTEGER"],
    ["avatar_url", "TEXT"],
    ["created_at", "INTEGER"],
  ];
  for (const [col, type] of userMigrations) {
    if (!userCols.has(col))
      db.prepare(`ALTER TABLE users ADD COLUMN ${col} ${type}`).run();
  }

  // ── Backfill image_query ───────────────────────────────────────────────
  const updateQuery = db.prepare(
    "UPDATE colleges SET image_query = ? WHERE slug = ? AND (image_query IS NULL OR image_query = '')"
  );
  db.transaction(() => colleges.forEach((c) => updateQuery.run(c[11], c[0])))();
}

init();

// ── Auth ───────────────────────────────────────────────────────────────────

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  const candidate = scryptSync(password, salt, 64);
  return timingSafeEqual(Buffer.from(hash, "hex"), candidate);
}

export function createUser(name: string, email: string, password: string) {
  const result = db
    .prepare("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)")
    .run(name, email.toLowerCase(), hashPassword(password));
  return { id: Number(result.lastInsertRowid), name, email: email.toLowerCase() };
}

export function findUserByEmail(email: string) {
  return db
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(email.toLowerCase()) as
    | { id: number; name: string; email: string; password_hash: string }
    | undefined;
}

export async function createSession(userId: number, name: string, email: string) {
  const token = await signToken({ id: userId, name, email });
  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: TOKEN_TTL,
    path: "/",
  });
}

export async function clearSession() {
  (await cookies()).delete(COOKIE_NAME);
}

export async function currentUser() {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}

// ── User profile ───────────────────────────────────────────────────────────

export function getUser(id: number) {
  return db
    .prepare(
      "SELECT id, name, email, bio, phone, city, state, target_exam, target_year, budget, avatar_url, created_at FROM users WHERE id = ?"
    )
    .get(id) as UserProfile | undefined;
}

export function updateUser(
  id: number,
  data: Partial<Pick<UserProfile, "name" | "bio" | "phone" | "city" | "state" | "target_exam" | "target_year" | "budget" | "avatar_url">>
) {
  const allowed = ["name", "bio", "phone", "city", "state", "target_exam", "target_year", "budget", "avatar_url"];
  const entries = Object.entries(data).filter(([k]) => allowed.includes(k));
  if (!entries.length) return;
  const fields = entries.map(([k]) => `${k} = ?`).join(", ");
  const values = entries.map(([, v]) => v);
  db.prepare(`UPDATE users SET ${fields} WHERE id = ?`).run(...values, id);
}

// ── Colleges ───────────────────────────────────────────────────────────────

export function searchColleges(params: {
  q?: string;
  location?: string;
  type?: string;
  maxFees?: number;
  page?: number;
}) {
  const page = Math.max(1, params.page ?? 1);
  const limit = 6;
  const where: string[] = [];
  const values: Record<string, string | number> = {};

  if (params.q) {
    where.push("(name LIKE @q OR city LIKE @q OR state LIKE @q)");
    values.q = `%${params.q}%`;
  }
  if (params.location) {
    where.push("(city = @location OR state = @location)");
    values.location = params.location;
  }
  if (params.type) {
    where.push("type = @type");
    values.type = params.type;
  }
  if (params.maxFees) {
    where.push("fees <= @maxFees");
    values.maxFees = params.maxFees;
  }

  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const total = (
    db.prepare(`SELECT COUNT(*) as count FROM colleges ${clause}`).get(values) as { count: number }
  ).count;
  const items = db
    .prepare(
      `SELECT * FROM colleges ${clause} ORDER BY rating DESC, placement DESC LIMIT @limit OFFSET @offset`
    )
    .all({ ...values, limit, offset: (page - 1) * limit }) as College[];
  return { items, total, page, pages: Math.ceil(total / limit) };
}

export function getCollege(slug: string) {
  return db.prepare("SELECT * FROM colleges WHERE slug = ?").get(slug) as College | undefined;
}

export function getCollegeByIds(ids: number[]) {
  if (!ids.length) return [];
  const placeholders = ids.map(() => "?").join(",");
  return db
    .prepare(`SELECT * FROM colleges WHERE id IN (${placeholders})`)
    .all(...ids) as College[];
}

export function recommendColleges(exam: string, rank: number) {
  return db
    .prepare(
      "SELECT * FROM colleges WHERE exams = ? AND cutoff >= ? ORDER BY cutoff ASC, rating DESC LIMIT 5"
    )
    .all(exam, rank) as College[];
}

export function facets() {
  return {
    locations: db
      .prepare("SELECT DISTINCT state as value FROM colleges ORDER BY state")
      .all() as { value: string }[],
    types: db
      .prepare("SELECT DISTINCT type as value FROM colleges ORDER BY type")
      .all() as { value: string }[],
    exams: db
      .prepare("SELECT DISTINCT exams as value FROM colleges ORDER BY exams")
      .all() as { value: string }[],
  };
}

// ── Saved colleges ─────────────────────────────────────────────────────────

export async function saveCollege(collegeId: number) {
  const user = await currentUser();
  if (!user) return { ok: false, status: 401 };
  db.prepare(
    "INSERT OR IGNORE INTO saved_colleges (user_id, college_id, created_at) VALUES (?, ?, ?)"
  ).run(user.id, collegeId, Date.now());
  return { ok: true, status: 200 };
}

export async function unsaveCollege(collegeId: number) {
  const user = await currentUser();
  if (!user) return { ok: false, status: 401 };
  db.prepare("DELETE FROM saved_colleges WHERE user_id = ? AND college_id = ?").run(
    user.id,
    collegeId
  );
  return { ok: true, status: 200 };
}

export async function savedCollegeIds() {
  const user = await currentUser();
  if (!user) return [];
  return (
    db
      .prepare("SELECT college_id FROM saved_colleges WHERE user_id = ?")
      .all(user.id) as { college_id: number }[]
  ).map((row) => row.college_id);
}

export async function savedColleges() {
  const user = await currentUser();
  if (!user) return [];
  return db
    .prepare(
      "SELECT colleges.* FROM saved_colleges JOIN colleges ON colleges.id = saved_colleges.college_id WHERE saved_colleges.user_id = ? ORDER BY saved_colleges.created_at DESC"
    )
    .all(user.id) as College[];
}

// ── Image resolution ───────────────────────────────────────────────────────

type CommonsSearchResponse = {
  query?: {
    pages?: Record<string, { imageinfo?: { thumburl?: string; url?: string }[] }>;
  };
};

type PageImageResponse = {
  query?: {
    pages?: Record<string, { thumbnail?: { source?: string } }>;
  };
};

const IMAGE_CACHE_TTL = 1000 * 60 * 60 * 24 * 30;

async function fetchJson<T>(url: string) {
  const response = await fetch(url, {
    headers: { "User-Agent": "CampusCompassMVP/1.0 (college discovery demo)" },
    next: { revalidate: 60 * 60 * 24 * 30 },
  });
  if (!response.ok) return null;
  return response.json() as Promise<T>;
}

async function fetchCommonsImage(query: string) {
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.search = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: query,
    gsrlimit: "1",
    prop: "imageinfo",
    iiprop: "url",
    iiurlwidth: "1200",
    format: "json",
    origin: "*",
  }).toString();

  const data = await fetchJson<CommonsSearchResponse>(url.toString());
  const page = data?.query?.pages ? Object.values(data.query.pages)[0] : null;
  return page?.imageinfo?.[0]?.thumburl ?? page?.imageinfo?.[0]?.url ?? null;
}

async function fetchWikipediaPageImage(title: string) {
  const url = new URL("https://en.wikipedia.org/w/api.php");
  url.search = new URLSearchParams({
    action: "query",
    titles: title,
    prop: "pageimages",
    pithumbsize: "1200",
    format: "json",
    origin: "*",
  }).toString();

  const data = await fetchJson<PageImageResponse>(url.toString());
  const page = data?.query?.pages ? Object.values(data.query.pages)[0] : null;
  return page?.thumbnail?.source ?? null;
}

export async function resolveCollegeImage(college: College) {
  const cachedAt = college.image_updated_at ?? 0;
  if (college.image_url && Date.now() - cachedAt < IMAGE_CACHE_TTL) {
    return college.image_url;
  }

  const imageQuery = college.image_query || `${college.name} campus`;
  const resolved =
    (await fetchCommonsImage(`file:${college.name}`)) ??
    (await fetchCommonsImage(`file:${imageQuery}`)) ??
    (await fetchCommonsImage(imageQuery)) ??
    (await fetchWikipediaPageImage(college.name));

  if (resolved) {
    db.prepare("UPDATE colleges SET image_url = ?, image_updated_at = ? WHERE id = ?").run(
      resolved,
      Date.now(),
      college.id
    );
  }

  return resolved;
}
