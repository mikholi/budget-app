export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  description: string;
  category: string;
  date: string;
}

export interface BudgetState {
  transactions: Transaction[];
  totalIncome: number;
  totalExpenses: number;
  balance: number;
}
