import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const status = searchParams.get("status") || "";
  const clubId = searchParams.get("clubId") || "";

  const events = await prisma.event.findMany({
    where: {
      AND: [
        q ? { name: { contains: q } } : {},
        status ? { status } : {},
        clubId ? { clubId: Number(clubId) } : {},
      ],
    },
    include: {
      club: { select: { name: true } },
      budgets: true,
      expenses: true,
    },
    orderBy: { eventDate: "asc" },
  });
  return NextResponse.json(events);
}

export async function POST(req: Request) {
  const data = await req.json();
  const event = await prisma.event.create({
    data: {
      ...data,
      clubId: Number(data.clubId),
      expectedParticipants: Number(data.expectedParticipants),
      eventDate: new Date(data.eventDate),
    },
    include: { club: { select: { name: true } } },
  });
  return NextResponse.json(event, { status: 201 });
}
