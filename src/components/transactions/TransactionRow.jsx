import React from "react";
import { useFinance } from "../../context/FinanceContext";
import { Pencil, Trash2, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { motion } from "framer-motion";

const categoryColorMap = {
  "Food & Dining":    { bg: "bg-emerald-500/10", text: "text-emerald-600", badge: "bg-emerald-500/10 text-emerald-700" },
  "Travel":           { bg: "bg-blue-500/10",    text: "text-blue-600",    badge: "bg-blue-500/10 text-blue-700" },
  "Bills & Utilities":{ bg: "bg-amber-500/10",   text: "text-amber-600",   badge: "bg-amber-500/10 text-amber-700" },
  "Shopping":         { bg: "bg-purple-500/10",  text: "text-purple-600",  badge: "bg-purple-500/10 text-purple-700" },
  "Entertainment":    { bg: "bg-pink-500/10",    text: "text-pink-600",    badge: "bg-pink-500/10 text-pink-700" },
  "Healthcare":       { bg: "bg-cyan-500/10",    text: "text-cyan-600",    badge: "bg-cyan-500/10 text-cyan-700" },
  "Transport":        { bg: "bg-orange-500/10",  text: "text-orange-600",  badge: "bg-orange-500/10 text-orange-700" },
  "Salary":           { bg: "bg-emerald-500/10", text: "text-emerald-600", badge: "bg-emerald-500/10 text-emerald-700" },
  "Freelance":        { bg: "bg-blue-500/10",    text: "text-blue-600",    badge: "bg-blue-500/10 text-blue-700" },
  "Investment":       { bg: "bg-purple-500/10",  text: "text-purple-600",  badge: "bg-purple-500/10 text-purple-700" },
};

const fallback = { bg: "bg-muted", text: "text-muted-foreground", badge: "bg-muted text-muted-foreground" };

export default function TransactionRow({ tx, onEdit, index }) {
  const { isAdmin, deleteTransaction } = useFinance();
  const isIncome = tx.type === "income";
  const colors = categoryColorMap[tx.category] || fallback;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.025, duration: 0.2 }}
      className="group flex items-center gap-3.5 px-5 py-3.5 hover:bg-muted/40 transition-colors"
    >
      {/* Icon */}
      <div className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${colors.bg}`}>
        {isIncome
          ? <ArrowUpRight className={`w-4 h-4 ${colors.text}`} />
          : <ArrowDownRight className={`w-4 h-4 ${colors.text}`} />
        }
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-medium leading-tight truncate">{tx.description}</p>
        <div className="flex items-center gap-2 mt-1">
          <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${colors.badge}`}>
            {tx.category}
          </span>
          <span className="text-[11px] text-muted-foreground">
            {format(new Date(tx.date), "MMM d, yyyy")}
          </span>
        </div>
      </div>

      {/* Amount + actions */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <span className={`text-sm font-bold tabular-nums ${isIncome ? "text-emerald-600" : "text-red-500"}`}>
          {isIncome ? "+" : "-"}${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </span>

        {isAdmin && (
          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity ml-1">
            <Button variant="ghost" size="icon" className="h-6 w-6 rounded-lg" onClick={() => onEdit(tx)}>
              <Pencil className="w-3 h-3 text-muted-foreground" />
            </Button>
            <Button variant="ghost" size="icon" className="h-6 w-6 rounded-lg hover:text-destructive" onClick={() => deleteTransaction(tx.id)}>
              <Trash2 className="w-3 h-3 text-muted-foreground hover:text-destructive" />
            </Button>
          </div>
        )}
      </div>
    </motion.div>
  );
}