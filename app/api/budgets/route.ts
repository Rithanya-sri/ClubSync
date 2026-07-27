import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const budgets = await prisma.budget.findMany({
    include: {
      event: {
        select: { name: true, expenses: { select: { amount: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(budgets);
}

export async function POST(req: Request) {
  const data = await req.json();
  const budget = await prisma.budget.create({
    data: {
      eventId: Number(data.eventId),
      allocatedBudget: Number(data.allocatedBudget),
      sponsorAmount: Number(data.sponsorAmount || 0),
      estimatedExpense: Number(data.estimatedExpense || 0),
    },
    include: { event: { select: { name: true } } },
  });
  return NextResponse.json(budget, { status: 201 });
}
