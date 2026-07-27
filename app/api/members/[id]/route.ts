import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const data = await req.json();
  const member = await prisma.member.update({
    where: { id: Number(id) },
    data: { ...data, clubId: Number(data.clubId), year: Number(data.year) },
    include: { club: { select: { name: true } } },
  });
  return NextResponse.json(member);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.member.delete({ where: { id: Number(id) } });
  return NextResponse.json({ success: true });
}
