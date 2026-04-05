import React, { useMemo } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { useFinance } from "../../context/FinanceContext";
import { motion } from "framer-motion";

const COLORS = [
  "#6366f1", "#10b981", "#f59e0b", "#ec4899", "#06b6d4", "#f97316", "#8b5cf6",
];

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  const total = payload[0]?.payload?.total || 1;
  const pct = ((d.value / total) * 100).toFixed(1);
  return (
    <div className="bg-card border border-border rounded-xl shadow-xl p-3 text-xs">
      <p className="font-semibold mb-1">{d.name}</p>
      <p className="text-muted-foreground">${d.value.toLocaleString()} <span className="text-foreground font-medium">({pct}%)</span></p>
    </div>
  );
}

export default function SpendingChart() {
  const { transactions } = useFinance();

  const { data, totalExpenses } = useMemo(() => {
    const map = {};
    let total = 0;
    transactions.filter((t) => t.type === "expense").forEach((t) => {
      map[t.category] = (map[t.category] || 0) + t.amount;
      total += t.amount;
    });
    const sorted = Object.entries(map)
      .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100, total }))
      .sort((a, b) => b.value - a.value);
    return { data: sorted, totalExpenses: total };
  }, [transactions]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.35 }}
      className="bg-card rounded-2xl border border-border p-6 shadow-sm h-full"
    >
      <div className="mb-5">
        <h3 className="text-sm font-semibold">Spending by Category</h3>
        <p className="text-[11px] text-muted-foreground mt-0.5">Total expenses breakdown</p>
      </div>

      <div className="relative h-44 w-full">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={52} outerRadius={76} paddingAngle={3} dataKey="value" stroke="none">
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip active={undefined} payload={undefined} />} />
          </PieChart>
        </ResponsiveContainer>
        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Total</p>
          <p className="text-base font-bold tabular-nums">${totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 0 })}</p>
        </div>
      </div>

      <div className="space-y-2 mt-4">
        {data.map((item, i) => {
          const pct = totalExpenses > 0 ? ((item.value / totalExpenses) * 100).toFixed(0) : 0;
          return (
            <div key={item.name} className="flex items-center gap-2.5">
              <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
              <span className="text-[11px] text-muted-foreground flex-1 truncate">{item.name}</span>
              <div className="flex items-center gap-2">
                <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: COLORS[i % COLORS.length] }} />
                </div>
                <span className="text-[11px] font-semibold tabular-nums w-12 text-right">${item.value.toLocaleString()}</span>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}