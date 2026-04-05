import React, { useMemo } from "react";
import { useFinance } from "../context/FinanceContext";
import InsightCard from "../components/insights/InsightCard";
import {
  ShoppingBag, TrendingUp, TrendingDown, PieChart, DollarSign, BarChart3,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from "recharts";

const CHART_COLORS = [
  "#6366f1", "#10b981", "#f59e0b", "#ec4899", "#06b6d4", "#f97316", "#8b5cf6",
];

function CustomBarTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-xl shadow-xl p-3 text-xs">
      <p className="font-semibold mb-0.5">{label}</p>
      <p className="text-muted-foreground">${payload[0].value.toLocaleString()}</p>
    </div>
  );
}

export default function Insights() {
  const { transactions, totals } = useFinance();

  const insights = useMemo(() => {
    const expensesByCategory = {};
    const incomesByCategory = {};
    const spendByDay = Array(7).fill(0);
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    
    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();
    const lastMonth = thisMonth === 0 ? 11 : thisMonth - 1;
    const lastMonthYear = thisMonth === 0 ? thisYear - 1 : thisYear;

    let thisMonthExpenses = 0, lastMonthExpenses = 0;
    let thisMonthIncome = 0, lastMonthIncome = 0;

    transactions.forEach((t) => {
      const date = new Date(t.date);
      const m = date.getMonth();
      const y = date.getFullYear();
      
      if (t.type === "expense") {
        expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + t.amount;
        spendByDay[date.getDay()] += t.amount;
        
        if (m === thisMonth && y === thisYear) thisMonthExpenses += t.amount;
        if (m === lastMonth && y === lastMonthYear) lastMonthExpenses += t.amount;
      } else {
        incomesByCategory[t.category] = (incomesByCategory[t.category] || 0) + t.amount;
        if (m === thisMonth && y === thisYear) thisMonthIncome += t.amount;
        if (m === lastMonth && y === lastMonthYear) lastMonthIncome += t.amount;
      }
    });

    const totalExpense = Object.values(expensesByCategory).reduce((a, b) => a + b, 0);
    const sortedCategories = Object.entries(expensesByCategory).sort((a, b) => b[1] - a[1]);
    const topCategory = sortedCategories[0];
    
    const topCategoryPercent = totalExpense > 0 ? ((topCategory?.[1] || 0) / totalExpense * 100).toFixed(1) : 0;
    const busiestDayIndex = spendByDay.indexOf(Math.max(...spendByDay));
    const busiestDay = dayNames[busiestDayIndex];

    const expenseChange = lastMonthExpenses > 0 ? Number(((thisMonthExpenses - lastMonthExpenses) / lastMonthExpenses * 100).toFixed(0)) : 0;
    const incomeChange = lastMonthIncome > 0 ? Number(((thisMonthIncome - lastMonthIncome) / lastMonthIncome * 100).toFixed(0)) : 0;
    const savingsRate = totals.income > 0 ? Number(((totals.balance / totals.income) * 100).toFixed(1)) : 0;

    const categoryChartData = sortedCategories
      .map(([name, value]) => ({ 
        name, 
        value: Math.round(value * 100) / 100,
        percent: totalExpense > 0 ? (value / totalExpense * 100).toFixed(0) : 0
      }));

    // Observations
    const observations = [];
    if (expenseChange > 10) observations.push({ text: `Your spending is up ${expenseChange}% this month. Try tracking smaller daily costs.`, type: "warning" });
    else if (expenseChange < 0) observations.push({ text: `Great job! You spent ${Math.abs(expenseChange)}% less than last month!`, type: "success" });
    
    if (topCategory) observations.push({ text: `${topCategory[0]} accounts for ${topCategoryPercent}% of your total spending.`, type: "info" });
    observations.push({ text: `You typically spend the most on ${busiestDay}s.`, type: "info" });

    return { 
      topCategory, 
      topCategoryPercent,
      expenseChange, 
      incomeChange, 
      savingsRate, 
      categoryChartData,
      observations,
      thisMonthExpenses,
      lastMonthExpenses,
      thisMonthIncome,
      lastMonthIncome
    };
  }, [transactions, totals]);

  return (
    <div className="space-y-6 pb-10">
      {/* Top Section: Quick Insights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <InsightCard 
          title="Highest Spending" 
          value={insights.topCategory?.[0] || "N/A"}
          description={insights.topCategory ? `${insights.topCategoryPercent}% of total expenses ($${insights.topCategory[1].toLocaleString()})` : "No expenses recorded"}
          icon={ShoppingBag} colorClass="text-red-500" bgClass="bg-red-500/10" borderClass="border-red-500/15" delay={0} 
        />
        <InsightCard 
          title="Monthly Delta"
          value={`${insights.expenseChange > 0 ? "+" : ""}${insights.expenseChange}%`}
          description={insights.expenseChange > 0 ? `${Math.abs(insights.expenseChange)}% more than last month` : insights.expenseChange < 0 ? `${Math.abs(insights.expenseChange)}% less — efficient!` : "Same as last month"}
          icon={insights.expenseChange > 0 ? TrendingUp : TrendingDown}
          colorClass={insights.expenseChange > 0 ? "text-red-500" : "text-emerald-500"}
          bgClass={insights.expenseChange > 0 ? "bg-red-500/10" : "bg-emerald-500/10"}
          borderClass={insights.expenseChange > 0 ? "border-red-500/15" : "border-emerald-500/15"} delay={0.1} 
        />
        <InsightCard 
          title="Savings Performance" 
          value={`${insights.savingsRate}%`}
          description={`Net savings are ${insights.savingsRate}% of total income`}
          icon={PieChart} colorClass="text-primary" bgClass="bg-primary/10" borderClass="border-primary/15" delay={0.2} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* Observations Panel */}
        <motion.div
           initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
           className="bg-card rounded-3xl border border-border p-6 shadow-sm overflow-hidden"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-foreground">Smart Observations</h3>
              <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider mt-0.5">Analysis from your data</p>
            </div>
            <div className="p-2 bg-primary/5 rounded-xl">
              <BarChart3 className="w-5 h-5 text-primary" />
            </div>
          </div>
          <div className="space-y-4">
            {insights.observations.map((obs, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 + (i * 0.1) }}
                className={`p-4 rounded-2xl border flex gap-4 items-start ${
                  obs.type === "warning" ? "bg-red-500/5 border-red-500/10" :
                  obs.type === "success" ? "bg-emerald-500/5 border-emerald-500/10" :
                  "bg-primary/5 border-primary/10"
                }`}
              >
                <div className={`mt-1 h-2 w-2 rounded-full shrink-0 ${
                  obs.type === "warning" ? "bg-red-500" :
                  obs.type === "success" ? "bg-emerald-500" :
                  "bg-primary"
                }`} />
                <p className="text-[13px] leading-relaxed font-medium text-foreground/80">{obs.text}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Category Breakdown */}
        <motion.div
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
          className="bg-card rounded-3xl border border-border p-6 shadow-sm"
        >
          <div className="mb-6">
            <h3 className="text-base font-bold text-foreground">Spending Pie</h3>
            <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider mt-0.5">Top Category Breakdown</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={insights.categoryChartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} strokeOpacity={0.4} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 500, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                <Tooltip content={<CustomBarTooltip active={undefined} payload={undefined} label={undefined} />} cursor={{ fill: "hsl(var(--muted))", opacity: 0.5, radius: 12 }} />
                <Bar dataKey="value" radius={[12, 12, 12, 12]} maxBarSize={40}>
                  {insights.categoryChartData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} fillOpacity={0.9} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Comparison Section */}
      <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="bg-card rounded-3xl border border-border p-8 shadow-sm"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h3 className="text-lg font-bold text-foreground">Monthly Comparison</h3>
            <p className="text-xs text-muted-foreground font-medium mt-1">Comparing this month vs last month performance</p>
          </div>
          
          <div className="flex gap-8">
            <div className="text-center">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Income Ratio</p>
              <p className={`text-xl font-black ${insights.incomeChange >= 0 ? "text-emerald-500" : "text-red-500"}`}>
                {insights.incomeChange >= 0 ? "+" : ""}{insights.incomeChange}%
              </p>
            </div>
            <div className="text-center border-l border-border pl-8">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Expense Ratio</p>
              <p className={`text-xl font-black ${insights.expenseChange <= 0 ? "text-emerald-500" : "text-red-500"}`}>
                {insights.expenseChange > 0 ? "+" : ""}{insights.expenseChange}%
              </p>
            </div>
          </div>
        </div>
        
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-muted/40 border border-border/50">
             <p className="text-xs font-bold text-muted-foreground mb-2">Income Performance</p>
             <div className="flex justify-between items-end gap-2">
                <div className="space-y-1">
                   <p className="text-[10px] uppercase font-bold text-muted-foreground">This Month</p>
                   <p className="text-sm font-black">${insights.thisMonthIncome.toLocaleString()}</p>
                </div>
                <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                   <div 
                     className="h-full bg-emerald-500 rounded-full" 
                     style={{ width: `${Math.min(100, (insights.thisMonthIncome / (insights.lastMonthIncome || 1)) * 50)}%` }}
                   />
                </div>
             </div>
          </div>
          <div className="p-4 rounded-2xl bg-muted/40 border border-border/50">
             <p className="text-xs font-bold text-muted-foreground mb-2">Expense Efficiency</p>
             <div className="flex justify-between items-end gap-2">
                <div className="space-y-1">
                   <p className="text-[10px] uppercase font-bold text-muted-foreground">This Month</p>
                   <p className="text-sm font-black">${insights.thisMonthExpenses.toLocaleString()}</p>
                </div>
                <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                   <div 
                     className="h-full bg-red-500 rounded-full" 
                     style={{ width: `${Math.min(100, (insights.thisMonthExpenses / (insights.lastMonthExpenses || 1)) * 50)}%` }}
                   />
                </div>
             </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}