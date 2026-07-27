import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const event = await prisma.event.findUnique({
    where: { id: Number(id) },
    include: {
      club: { select: { name: true } },
      budgets: true,
      expenses: true,
      sponsors: true,
      tasks: true,
      feedbacks: true,
    },
  });
  if (!event) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(event);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const data = await req.json();
  const event = await prisma.event.update({
    where: { id: Number(id) },
    data: {
      ...data,
      clubId: Number(data.clubId),
      expectedParticipants: Number(data.expectedParticipants),
      eventDate: new Date(data.eventDate),
    },
    include: { club: { select: { name: true } } },
  });
  return NextResponse.json(event);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.event.delete({ where: { id: Number(id) } });
  return NextResponse.json({ success: true });
}
