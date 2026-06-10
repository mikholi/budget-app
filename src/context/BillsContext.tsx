import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Bill } from '../types';

const STORAGE_KEY = '@budget_bills';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

interface BillsContextType {
  bills: Bill[];
  addBill: (bill: Omit<Bill, 'id' | 'isPaid' | 'notificationIds'>) => Promise<void>;
  deleteBill: (id: string) => Promise<void>;
  markBillPaid: (id: string) => Promise<void>;
  markBillUnpaid: (id: string) => Promise<void>;
  isLoading: boolean;
}

const BillsContext = createContext<BillsContextType | undefined>(undefined);

const formatAmount = (amount: number) =>
  amount.toLocaleString('fi-FI', { style: 'currency', currency: 'EUR' });

async function scheduleNotifications(bill: Bill): Promise<string[]> {
  const { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') return [];

  const dueDate = new Date(bill.dueDate);
  const now = new Date();
  const ids: string[] = [];

  const threeDaysBefore = new Date(dueDate);
  threeDaysBefore.setDate(threeDaysBefore.getDate() - 3);
  threeDaysBefore.setHours(9, 0, 0, 0);

  if (threeDaysBefore > now) {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Lasku erääntyy pian',
        body: `${bill.name} – ${formatAmount(bill.amount)} erääntyy 3 päivän kuluttua`,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: threeDaysBefore,
      },
    });
    ids.push(id);
  }

  const oneDayBefore = new Date(dueDate);
  oneDayBefore.setDate(oneDayBefore.getDate() - 1);
  oneDayBefore.setHours(9, 0, 0, 0);

  if (oneDayBefore > now) {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Lasku erääntyy huomenna',
        body: `${bill.name} – ${formatAmount(bill.amount)}`,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: oneDayBefore,
      },
    });
    ids.push(id);
  }

  const dueMorning = new Date(dueDate);
  dueMorning.setHours(8, 0, 0, 0);

  if (dueMorning > now) {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: '⚠️ Lasku erääntyy tänään!',
        body: `${bill.name} – ${formatAmount(bill.amount)}`,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: dueMorning,
      },
    });
    ids.push(id);
  }

  return ids;
}

async function cancelNotifications(ids: string[]): Promise<void> {
  await Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id)));
}

export function BillsProvider({ children }: { children: React.ReactNode }) {
  const [bills, setBills] = useState<Bill[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Notifications.requestPermissionsAsync();
    AsyncStorage.getItem(STORAGE_KEY).then((data) => {
      if (data) setBills(JSON.parse(data));
      setIsLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!isLoading) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(bills));
    }
  }, [bills, isLoading]);

  const addBill = useCallback(async (billData: Omit<Bill, 'id' | 'isPaid' | 'notificationIds'>) => {
    const newBill: Bill = {
      ...billData,
      id: Date.now().toString(),
      isPaid: false,
      notificationIds: [],
    };
    const ids = await scheduleNotifications(newBill);
    newBill.notificationIds = ids;
    setBills((prev) => [newBill, ...prev].sort((a, b) =>
      new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
    ));
  }, []);

  const deleteBill = useCallback(async (id: string) => {
    setBills((prev) => {
      const bill = prev.find((b) => b.id === id);
      if (bill) cancelNotifications(bill.notificationIds);
      return prev.filter((b) => b.id !== id);
    });
  }, []);

  const markBillPaid = useCallback(async (id: string) => {
    setBills((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        cancelNotifications(b.notificationIds);
        return { ...b, isPaid: true, notificationIds: [] };
      })
    );
  }, []);

  const markBillUnpaid = useCallback(async (id: string) => {
    setBills((prev) => {
      const updated = prev.map((b) => (b.id === id ? { ...b, isPaid: false } : b));
      const bill = updated.find((b) => b.id === id);
      if (bill) {
        scheduleNotifications(bill).then((ids) => {
          setBills((current) =>
            current.map((b) => (b.id === id ? { ...b, notificationIds: ids } : b))
          );
        });
      }
      return updated;
    });
  }, []);

  return (
    <BillsContext.Provider value={{ bills, addBill, deleteBill, markBillPaid, markBillUnpaid, isLoading }}>
      {children}
    </BillsContext.Provider>
  );
}

export function useBills() {
  const ctx = useContext(BillsContext);
  if (!ctx) throw new Error('useBills must be used within BillsProvider');
  return ctx;
}
