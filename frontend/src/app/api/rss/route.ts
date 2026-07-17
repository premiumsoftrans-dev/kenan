import { NextResponse } from "next/server";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function GET() {
  let items = "";
  try {
    const res = await fetch(`${API}/articles?limit=50`, { next: { revalidate: 600 } });
    const json = await res.json();
    const articles = (json.data ?? []) as {
      title: string;
      slug: string;
      excerpt?: string;
      publishedAt?: string;
    }[];
    items = articles
      .map(
        (a) => `
    <item>
      <title><![CDATA[${a.title}]]></title>
      <link>${SITE}/meqaleler/${a.slug}</link>
      <guid>${SITE}/meqaleler/${a.slug}</guid>
      <description><![CDATA[${a.excerpt ?? ""}]]></description>
      <pubDate>${a.publishedAt ? new Date(a.publishedAt).toUTCString() : ""}</pubDate>
    </item>`
      )
      .join("");
  } catch {
    items = "";
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>EduAz — Təhsil Dünyası</title>
    <link>${SITE}</link>
    <description>Azərbaycan dilində təhsil məqalələri və xəbərlər</description>
    <language>az</language>
    ${items}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=600",
    },
  });
}
