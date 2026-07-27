import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const [clubs, members, events, budgets, expenses, tasks, sponsors, feedbacks] =
    await Promise.all([
      prisma.club.count(),
      prisma.member.count(),
      prisma.event.count({ where: { status: "Upcoming" } }),
      prisma.budget.aggregate({ _sum: { allocatedBudget: true, sponsorAmount: true } }),
      prisma.expense.aggregate({ _sum: { amount: true } }),
      prisma.task.groupBy({ by: ["status"], _count: { _all: true } }),
      prisma.sponsor.aggregate({ _sum: { contributionAmount: true } }),
      prisma.feedback.aggregate({ _avg: { rating: true }, _count: { _all: true } }),
    ]);

  const totalAllocated = budgets._sum.allocatedBudget ?? 0;
  const totalSponsor = budgets._sum.sponsorAmount ?? 0;
  const totalBudget = totalAllocated + totalSponsor;
  const totalExpenses = expenses._sum.amount ?? 0;
  const remainingBudget = totalBudget - totalExpenses;

  // Recent events
  const recentEvent = await prisma.event.findFirst({ orderBy: { createdAt: "desc" }, include: { club: { select: { name: true } } } });
  const recentExpense = await prisma.expense.findFirst({ orderBy: { createdAt: "desc" }, include: { event: { select: { name: true } } } });
  const recentSponsor = await prisma.sponsor.findFirst({ orderBy: { createdAt: "desc" }, include: { event: { select: { name: true } } } });

  // Events per month (last 6 months)
  const allEvents = await prisma.event.findMany({ select: { eventDate: true } });
  const monthMap: Record<string, number> = {};
  allEvents.forEach((e: { eventDate: Date }) => {
    const key = e.eventDate.toISOString().slice(0, 7);
    monthMap[key] = (monthMap[key] || 0) + 1;
  });
  const eventsByMonth = Object.entries(monthMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([month, count]) => ({ month, count }));

  // Club-wise budget
  const clubBudgets = await prisma.club.findMany({
    select: {
      name: true,
      events: { select: { budgets: { select: { allocatedBudget: true } } } },
    },
  });
  const clubBudgetData = clubBudgets.map((c) => ({
    name: c.name,
    budget: c.events.flatMap((e) => e.budgets).reduce((sum, b) => sum + b.allocatedBudget, 0),
  }));

  // Budget vs expenses per event
  const budgetVsExpenses = await prisma.event.findMany({
    select: {
      name: true,
      budgets: { select: { allocatedBudget: true } },
      expenses: { select: { amount: true } },
    },
    take: 6,
  });
  const bvData = budgetVsExpenses.map((e) => ({
    name: e.name.length > 15 ? e.name.slice(0, 15) + "..." : e.name,
    budget: e.budgets[0]?.allocatedBudget ?? 0,
    expenses: e.expenses.reduce((s, x) => s + x.amount, 0),
  }));

  // Top club calculation
  const topClub = await getTopClub();

  const completedTasks = tasks.find((t) => t.status === "Completed")?._count._all ?? 0;
  const pendingTasks = tasks.find((t) => t.status === "Pending")?._count._all ?? 0;

  return NextResponse.json({
    totalClubs: clubs,
    totalMembers: members,
    upcomingEvents: events,
    totalBudget,
    totalExpenses,
    remainingBudget,
    totalSponsorAmount: sponsors._sum.contributionAmount ?? 0,
    completedTasks,
    pendingTasks,
    avgFeedbackRating: feedbacks._avg.rating ?? 0,
    totalFeedback: feedbacks._count._all,
    recentEvent,
    recentExpense,
    recentSponsor,
    eventsByMonth,
    clubBudgetData,
    budgetVsExpenses: bvData,
    topClub,
  });
}

async function getTopClub() {
  const clubs = await prisma.club.findMany({
    include: {
      events: {
        include: {
          budgets: true,
          expenses: true,
          feedbacks: true,
        },
      },
    },
  });

  if (!clubs.length) return null;

  const scored = clubs.map((club) => {
    const completedEvents = club.events.filter((e) => e.status === "Completed").length;
    const totalEvents = club.events.length;
    const feedbacks = club.events.flatMap((e) => e.feedbacks);
    const avgRating = feedbacks.length
      ? feedbacks.reduce((s, f) => s + f.rating, 0) / feedbacks.length
      : 0;
    let overspend = 0;
    club.events.forEach((e) => {
      const budget = e.budgets[0]?.allocatedBudget ?? 0;
      const spent = e.expenses.reduce((s, x) => s + x.amount, 0);
      if (spent > budget) overspend += spent - budget;
    });
    const score = completedEvents * 3 + avgRating * 2 - overspend * 0.001;
    return { club, completedEvents, totalEvents, avgRating, overspend, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored[0];
  return {
    name: top.club.name,
    completedEvents: top.completedEvents,
    totalEvents: top.totalEvents,
    avgRating: top.avgRating.toFixed(1),
    overspend: top.overspend.toFixed(0),
  };
}
