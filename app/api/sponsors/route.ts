import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const eventId = searchParams.get("eventId") || "";

  const sponsors = await prisma.sponsor.findMany({
    where: {
      AND: [
        q ? { companyName: { contains: q } } : {},
        eventId ? { eventId: Number(eventId) } : {},
      ],
    },
    include: { event: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(sponsors);
}

export async function POST(req: Request) {
  const data = await req.json();
  const sponsor = await prisma.sponsor.create({
    data: {
      ...data,
      eventId: Number(data.eventId),
      contributionAmount: Number(data.contributionAmount),
    },
    include: { event: { select: { name: true } } },
  });
  return NextResponse.json(sponsor, { status: 201 });
}
