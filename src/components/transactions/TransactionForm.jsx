import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CATEGORIES } from "../../data/mockData";
import { X } from "lucide-react";
import { motion } from "framer-motion";

const expenseCategories = CATEGORIES.filter((c) => !["Salary", "Freelance", "Investment"].includes(c.name));
const incomeCategories = CATEGORIES.filter((c) => ["Salary", "Freelance", "Investment"].includes(c.name));

export default function TransactionForm({ onSubmit, onCancel, editingTransaction }) {
  const [form, setForm] = useState({
    date: new Date().toISOString().split("T")[0],
    description: "",
    amount: "",
    category: "",
    type: "expense",
  });

  useEffect(() => {
    if (editingTransaction) {
      setForm({
        date: editingTransaction.date,
        description: editingTransaction.description,
        amount: String(editingTransaction.amount),
        category: editingTransaction.category,
        type: editingTransaction.type,
      });
    }
  }, [editingTransaction]);

  const categories = form.type === "income" ? incomeCategories : expenseCategories;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...form, amount: parseFloat(form.amount) });
    setForm({ date: new Date().toISOString().split("T")[0], description: "", amount: "", category: "", type: "expense" });
  };

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      className="bg-card rounded-2xl border border-border p-5 shadow-sm mb-4 overflow-hidden"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[13px] font-semibold">{editingTransaction ? "Edit Transaction" : "New Transaction"}</h3>
        <Button variant="ghost" size="icon" className="h-6 w-6 rounded-lg" onClick={onCancel}>
          <X className="w-3.5 h-3.5" />
        </Button>
      </div>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div className="space-y-1.5">
          <Label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Type</Label>
          <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v, category: "" })}>
            <SelectTrigger className="h-9 text-[13px] rounded-xl border-border/60">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="income">Income</SelectItem>
              <SelectItem value="expense">Expense</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Description</Label>
          <Input className="h-9 text-[13px] rounded-xl border-border/60" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What was it for?" required />
        </div>
        <div className="space-y-1.5">
          <Label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Amount</Label>
          <Input type="number" step="0.01" min="0" className="h-9 text-[13px] rounded-xl border-border/60" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="0.00" required />
        </div>
        <div className="space-y-1.5">
          <Label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Category</Label>
          <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
            <SelectTrigger className="h-9 text-[13px] rounded-xl border-border/60">
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((c) => (<SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Date</Label>
          <Input type="date" className="h-9 text-[13px] rounded-xl border-border/60" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
        </div>
        <div className="flex items-end">
          <Button type="submit" className="w-full h-9 text-[13px] rounded-xl shadow-sm">
            {editingTransaction ? "Update" : "Add Transaction"}
          </Button>
        </div>
      </form>
    </motion.div>
  );
}