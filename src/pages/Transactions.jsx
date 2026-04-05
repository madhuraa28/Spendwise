import React, { useState, useMemo } from "react";
import { useFinance } from "../context/FinanceContext";
import TransactionFilters from "../components/transactions/TransactionFilters";
import TransactionRow from "../components/transactions/TransactionRow";
import TransactionForm from "../components/transactions/TransactionForm";
import { Button } from "@/components/ui/button";
import { Plus, Inbox } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

export default function Transactions() {
  const { transactions, isAdmin, addTransaction, updateTransaction } = useFinance();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("date-desc");
  const [showForm, setShowForm] = useState(false);
  const [editingTx, setEditingTx] = useState(null);

  const filtered = useMemo(() => {
    let result = [...transactions];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) => t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)
      );
    }
    if (typeFilter !== "all") result = result.filter((t) => t.type === typeFilter);
    const [field, dir] = sortBy.split("-");
    result.sort((a, b) => {
      if (field === "date") return dir === "desc" ? new Date(b.date) - new Date(a.date) : new Date(a.date) - new Date(b.date);
      return dir === "desc" ? b.amount - a.amount : a.amount - b.amount;
    });
    return result;
  }, [transactions, search, typeFilter, sortBy]);

  const handleSubmit = (data) => {
    if (editingTx) { updateTransaction(editingTx.id, data); setEditingTx(null); }
    else addTransaction(data);
    setShowForm(false);
  };

  const handleEdit = (tx) => { setEditingTx(tx); setShowForm(true); };

  const income = filtered.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expenses = filtered.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-4">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-[13px] text-muted-foreground font-medium">{filtered.length} transaction{filtered.length !== 1 ? "s" : ""}</span>
          <span className="text-[11px] text-emerald-600 font-semibold">+${income.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          <span className="text-[11px] text-red-500 font-semibold">-${expenses.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
        </div>
        {isAdmin && (
          <Button size="sm" className="h-8 text-[13px] gap-1.5 rounded-xl px-4 shadow-sm" onClick={() => { setEditingTx(null); setShowForm(!showForm); }}>
            <Plus className="w-3.5 h-3.5" />
            Add
          </Button>
        )}
      </div>

      <AnimatePresence>
        {showForm && isAdmin && (
          <TransactionForm onSubmit={handleSubmit} onCancel={() => { setShowForm(false); setEditingTx(null); }} editingTransaction={editingTx} />
        )}
      </AnimatePresence>

      <TransactionFilters search={search} setSearch={setSearch} typeFilter={typeFilter} setTypeFilter={setTypeFilter} sortBy={sortBy} setSortBy={setSortBy} />

      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
              <Inbox className="w-6 h-6 opacity-50" />
            </div>
            <p className="text-sm font-semibold">No transactions found</p>
            <p className="text-xs mt-1 text-muted-foreground/70">Try adjusting your search or filters</p>
          </motion.div>
        ) : (
          <div>
            {filtered.map((tx, i) => (
              <div key={tx.id} className={i < filtered.length - 1 ? "border-b border-border/50" : ""}>
                <TransactionRow tx={tx} onEdit={handleEdit} index={i} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}