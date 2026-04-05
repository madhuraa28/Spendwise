import React from "react";
import { motion } from "framer-motion";

export default function InsightCard({ title, value, description, icon: Icon, colorClass, bgClass, borderClass, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={`bg-card rounded-2xl border ${borderClass || "border-border"} p-5 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden relative group`}
    >
      <div className={`absolute -top-4 -right-4 w-20 h-20 rounded-full ${bgClass} opacity-30 blur-xl group-hover:opacity-50 transition-opacity`} />
      <div className="relative flex items-start gap-3.5">
        <div className={`p-2.5 rounded-xl ${bgClass} border ${borderClass || "border-transparent"} flex-shrink-0`}>
          <Icon className={`w-4 h-4 ${colorClass}`} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1">
            {title}
          </p>
          <p className={`text-xl font-bold tracking-tight ${colorClass}`}>{value}</p>
          <p className="text-[11px] text-muted-foreground mt-1.5 leading-relaxed">{description}</p>
        </div>
      </div>
    </motion.div>
  );
}