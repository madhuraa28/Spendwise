import React from "react";
import { motion } from "framer-motion";

export default function SummaryCard({ title, amount, icon: Icon, colorClass, bgClass, borderClass, gradientFrom, delay = 0, trend, trendLabel }) {
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(Math.abs(amount));

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={`relative bg-card rounded-2xl border ${borderClass} p-5 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden group`}
    >
      {/* Background glow */}
      <div className={`absolute -top-6 -right-6 w-24 h-24 rounded-full ${bgClass} opacity-40 blur-2xl group-hover:opacity-60 transition-opacity`} />

      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <div className={`p-2.5 rounded-xl ${bgClass} border ${borderClass}`}>
            <Icon className={`w-4 h-4 ${colorClass}`} />
          </div>
          {trend !== undefined && (
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${trend >= 0 ? "bg-emerald-500/10 text-emerald-600" : "bg-red-500/10 text-red-600"}`}>
              {trend >= 0 ? "+" : ""}{trend}%
            </span>
          )}
        </div>
        <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground mb-1.5">
          {title}
        </p>
        <p className={`text-2xl font-bold tracking-tight tabular-nums ${colorClass}`}>
          {amount < 0 ? "-" : ""}{formatted}
        </p>
        {trendLabel && (
          <p className="text-[11px] text-muted-foreground mt-1.5">{trendLabel}</p>
        )}
      </div>
    </motion.div>
  );
}