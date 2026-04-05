import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import { initialTransactions } from "../data/mockData";

const FinanceContext = createContext();

const STORAGE_KEY = "finance_dashboard_data";

function loadFromStorage() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    return JSON.parse(saved);
  }
  return null;
}

export function FinanceProvider({ children }) {
  const stored = loadFromStorage();
  const [transactions, setTransactions] = useState(stored?.transactions || initialTransactions);
  const [role, setRole] = useState(stored?.role || "admin");
  const [darkMode, setDarkMode] = useState(stored?.darkMode || false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ transactions, role, darkMode }));
  }, [transactions, role, darkMode]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  const addTransaction = (tx) => {
    const newTx = { ...tx, id: Date.now() };
    setTransactions((prev) => [newTx, ...prev]);
  };

  const updateTransaction = (id, updates) => {
    setTransactions((prev) =>
      prev.map((tx) => (tx.id === id ? { ...tx, ...updates } : tx))
    );
  };

  const deleteTransaction = (id) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  };

  const totals = useMemo(() => {
    const income = transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);
    const expenses = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);
    return { income, expenses, balance: income - expenses };
  }, [transactions]);

  const isAdmin = role === "admin";

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        role,
        setRole,
        isAdmin,
        darkMode,
        setDarkMode,
        totals,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  return useContext(FinanceContext);
}