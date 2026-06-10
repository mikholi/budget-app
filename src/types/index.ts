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

export interface Bill {
  id: string;
  name: string;
  bankAccount: string;
  referenceNumber: string;
  referenceMessage: string;
  amount: number;
  dueDate: string;
  isPaid: boolean;
  notificationIds: string[];
}
