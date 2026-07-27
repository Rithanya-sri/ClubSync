import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const data = await req.json();
  const budget = await prisma.budget.update({
    where: { id: Number(id) },
    data: {
      eventId: Number(data.eventId),
      allocatedBudget: Number(data.allocatedBudget),
      sponsorAmount: Number(data.sponsorAmount || 0),
      estimatedExpense: Number(data.estimatedExpense || 0),
    },
  });
  return NextResponse.json(budget);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.budget.delete({ where: { id: Number(id) } });
  return NextResponse.json({ success: true });
}
