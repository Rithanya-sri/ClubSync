import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const club = await prisma.club.findUnique({
    where: { id: Number(id) },
    include: {
      members: true,
      events: { include: { budgets: true, expenses: true, feedbacks: true } },
    },
  });
  if (!club) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(club);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const data = await req.json();
  const club = await prisma.club.update({ where: { id: Number(id) }, data });
  return NextResponse.json(club);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.club.delete({ where: { id: Number(id) } });
  return NextResponse.json({ success: true });
}
