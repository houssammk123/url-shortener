import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET analytics for a specific link
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const link = await prisma.link.findUnique({
    where: { id },
    include: {
      clicks: {
        orderBy: { createdAt: "desc" },
        take: 100,
      },
      _count: { select: { clicks: true } },
    },
  });

  if (!link) {
    return NextResponse.json({ error: "Link not found" }, { status: 404 });
  }

  // Aggregate stats
  const clicks = await prisma.click.findMany({
    where: { linkId: id },
    select: { createdAt: true, browser: true, os: true, country: true },
  });

  // Clicks per day (last 7 days)
  const now = new Date();
  const clicksPerDay: Record<string, number> = {};
  for (let i = 0; i < 7; i++) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const key = date.toISOString().split("T")[0];
    clicksPerDay[key] = 0;
  }
  for (const click of clicks) {
    const key = click.createdAt.toISOString().split("T")[0];
    if (key in clicksPerDay) clicksPerDay[key]++;
  }

  // Browser stats
  const browsers: Record<string, number> = {};
  for (const click of clicks) {
    const b = click.browser || "Unknown";
    browsers[b] = (browsers[b] || 0) + 1;
  }

  // OS stats
  const osStat: Record<string, number> = {};
  for (const click of clicks) {
    const o = click.os || "Unknown";
    osStat[o] = (osStat[o] || 0) + 1;
  }

  // Country stats
  const countries: Record<string, number> = {};
  for (const click of clicks) {
    const c = click.country || "Unknown";
    countries[c] = (countries[c] || 0) + 1;
  }

  return NextResponse.json({
    link,
    stats: {
      totalClicks: link._count.clicks,
      clicksPerDay,
      browsers,
      os: osStat,
      countries,
    },
  });
}

// DELETE a link
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  await prisma.click.deleteMany({ where: { linkId: id } });
  await prisma.link.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
