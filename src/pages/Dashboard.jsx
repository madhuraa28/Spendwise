import React from "react";
import { useFinance } from "../context/FinanceContext";
import { useAuth } from "@/lib/AuthContext";
import SummaryCard from "../components/dashboard/SummaryCard";
import TrendChart from "../components/dashboard/TrendChart";
import SpendingChart from "../components/dashboard/SpendingChart";
import { Wallet, TrendingUp, TrendingDown } from "lucide-react";

export default function Dashboard() {
  const { totals } = useFinance();
  const { user } = useAuth();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          {getGreeting()}, {user?.name?.split(' ')[0] || "User"}!
        </h1>
        <p className="text-sm text-muted-foreground">
          Here's what's happening with your finances today.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SummaryCard
          title="Total Balance"
          amount={totals.balance}
          icon={Wallet}
          colorClass="text-primary"
          bgClass="bg-primary/10"
          borderClass="border-primary/15"
          trend={12}
          trendLabel="vs last month"
          delay={0} gradientFrom={undefined}        />
        <SummaryCard
          title="Total Income"
          amount={totals.income}
          icon={TrendingUp}
          colorClass="text-emerald-600"
          bgClass="bg-emerald-500/10"
          borderClass="border-emerald-500/15"
          trend={8}
          trendLabel="vs last month"
          delay={0.08} gradientFrom={undefined}        />
        <SummaryCard
          title="Total Expenses"
          amount={totals.expenses}
          icon={TrendingDown}
          colorClass="text-red-600"
          bgClass="bg-red-500/10"
          borderClass="border-red-500/15"
          trend={-5}
          trendLabel="vs last month"
          delay={0.14} gradientFrom={undefined}        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <div className="lg:col-span-3">
          <TrendChart />
        </div>
        <div className="lg:col-span-2">
          <SpendingChart />
        </div>
      </div>
    </div>
  );
}