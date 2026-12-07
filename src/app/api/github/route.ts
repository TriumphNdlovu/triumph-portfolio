import { NextResponse } from "next/server";

/**
 * Contribution calendar for the GitHub widgets.
 *
 * GitHub has no public JSON endpoint for the contribution graph, so this reads
 * the same HTML fragment github.com uses for profile pages and keeps the result
 * for an hour.
 */

const USER = "TriumphNdlovu";

export const revalidate = 3600;

export interface ContributionDay {
  date: string;
  level: number;
  count: number;
}

export async function GET() {
  try {
    const res = await fetch(`https://github.com/users/${USER}/contributions`, {
      headers: { "User-Agent": "Mozilla/5.0 (portfolio widget)" },
      next: { revalidate },
    });
    if (!res.ok) throw new Error(`GitHub responded ${res.status}`);
    const html = await res.text();

    // tooltip id -> count ("No contributions on…", "1 contribution on…", "12 contributions on…")
    const counts = new Map<string, number>();
    for (const m of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
      const n = /^(\d[\d,]*)\s+contribution/.exec(m[2].trim());
      counts.set(m[1], n ? Number(n[1].replace(/,/g, "")) : 0);
    }

    const days: ContributionDay[] = [];
    for (const m of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
      const tag = m[0];
      const date = /data-date="([^"]+)"/.exec(tag)?.[1];
      const id = /\bid="([^"]+)"/.exec(tag)?.[1];
      const level = Number(/data-level="(\d)"/.exec(tag)?.[1] ?? 0);
      if (date) days.push({ date, level, count: (id && counts.get(id)) || 0 });
    }
    if (days.length === 0) throw new Error("No contribution data found");

    days.sort((a, b) => a.date.localeCompare(b.date));
    const total = days.reduce((s, d) => s + d.count, 0);
    return NextResponse.json({ user: USER, total, days });
  } catch (err) {
    console.error("GitHub contributions:", err);
    return NextResponse.json({ user: USER, total: 0, days: [], error: true }, { status: 502 });
  }
}
