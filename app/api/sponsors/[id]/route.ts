import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const data = await req.json();
  const sponsor = await prisma.sponsor.update({
    where: { id: Number(id) },
    data: {
      ...data,
      eventId: Number(data.eventId),
      contributionAmount: Number(data.contributionAmount),
    },
  });
  return NextResponse.json(sponsor);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.sponsor.delete({ where: { id: Number(id) } });
  return NextResponse.json({ success: true });
}
