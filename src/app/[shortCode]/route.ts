import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseUserAgent } from "@/lib/utils";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ shortCode: string }> }
) {
  const { shortCode } = await params;

  const link = await prisma.link.findUnique({
    where: { shortCode },
  });

  if (!link) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  // Track the click
  const ua = req.headers.get("user-agent") || "";
  const { browser, os } = parseUserAgent(ua);
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";
  const referer = req.headers.get("referer") || null;

  await prisma.click.create({
    data: {
      linkId: link.id,
      ip,
      browser,
      os,
      referer,
      country: null,
    },
  });

  return NextResponse.redirect(link.url);
}
