import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateShortCode, isValidUrl } from "@/lib/utils";

// GET all links with click counts
export async function GET() {
  const links = await prisma.link.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { clicks: true } },
    },
  });

  return NextResponse.json(links);
}

// POST create a new short link
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { url, customCode, title } = body;

  if (!url || !isValidUrl(url)) {
    return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
  }

  let shortCode = customCode || generateShortCode();

  // Check if custom code already exists
  if (customCode) {
    const existing = await prisma.link.findUnique({
      where: { shortCode: customCode },
    });
    if (existing) {
      return NextResponse.json(
        { error: "Short code already taken" },
        { status: 409 }
      );
    }
  } else {
    // Ensure generated code is unique
    let exists = true;
    while (exists) {
      const found = await prisma.link.findUnique({ where: { shortCode } });
      if (!found) exists = false;
      else shortCode = generateShortCode();
    }
  }

  const link = await prisma.link.create({
    data: { url, shortCode, title: title || null },
  });

  return NextResponse.json(link, { status: 201 });
}
