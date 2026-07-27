import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const data = await req.json();
  const expense = await prisma.expense.update({
    where: { id: Number(id) },
    data: {
      eventId: Number(data.eventId),
      category: data.category,
      amount: Number(data.amount),
      description: data.description,
      date: data.date ? new Date(data.date) : new Date(),
    },
  });
  return NextResponse.json(expense);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.expense.delete({ where: { id: Number(id) } });
  return NextResponse.json({ success: true });
}
