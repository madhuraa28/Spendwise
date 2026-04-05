import React from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search } from "lucide-react";

export default function TransactionFilters({ search, setSearch, typeFilter, setTypeFilter, sortBy, setSortBy }) {
  return (
    <div className="flex flex-col sm:flex-row gap-2.5 mb-4">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
        <Input
                  placeholder="Search by description or category..."
                  className="pl-9 h-9 text-[13px] bg-card border-border/60 rounded-xl"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)} type={undefined}        />
      </div>
      <Select value={typeFilter} onValueChange={setTypeFilter}>
        <SelectTrigger className="w-full sm:w-[120px] h-9 text-[13px] bg-card border-border/60 rounded-xl">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className={undefined} children={undefined}>
          <SelectItem value="all" className={undefined} children={undefined}>All Types</SelectItem>
          <SelectItem value="income" className={undefined} children={undefined}>Income</SelectItem>
          <SelectItem value="expense" className={undefined} children={undefined}>Expense</SelectItem>
        </SelectContent>
      </Select>
      <Select value={sortBy} onValueChange={setSortBy}>
        <SelectTrigger className="w-full sm:w-[140px] h-9 text-[13px] bg-card border-border/60 rounded-xl">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className={undefined} children={undefined}>
          <SelectItem value="date-desc" className={undefined} children={undefined}>Newest First</SelectItem>
          <SelectItem value="date-asc" className={undefined} children={undefined}>Oldest First</SelectItem>
          <SelectItem value="amount-desc" className={undefined} children={undefined}>Highest Amount</SelectItem>
          <SelectItem value="amount-asc" className={undefined} children={undefined}>Lowest Amount</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}