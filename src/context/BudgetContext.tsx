import React, { createContext, useContext, useState, useCallback } from 'react';
import { Transaction, BudgetState } from '../types';

interface BudgetContextType extends BudgetState {
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  deleteTransaction: (id: string) => void;
}

const BudgetContext = createContext<BudgetContextType | undefined>(undefined);

const calcTotals = (transactions: Transaction[]) => {
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  return { totalIncome, totalExpenses, balance: totalIncome - totalExpenses };
};

export function BudgetProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const addTransaction = useCallback((transaction: Omit<Transaction, 'id'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: Date.now().toString(),
    };
    setTransactions((prev) => [newTransaction, ...prev]);
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const { totalIncome, totalExpenses, balance } = calcTotals(transactions);

  return (
    <BudgetContext.Provider
      value={{ transactions, totalIncome, totalExpenses, balance, addTransaction, deleteTransaction }}
    >
      {children}
    </BudgetContext.Provider>
  );
}

export function useBudget() {
  const context = useContext(BudgetContext);
  if (!context) throw new Error('useBudget must be used within BudgetProvider');
  return context;
}
