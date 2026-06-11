import React, { useRef, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Animated, Easing, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBudget } from '../context/BudgetContext';
import { useBills } from '../context/BillsContext';
import { useTheme } from '../context/ThemeContext';
import { ColorScheme } from '../constants/colors';
import { Transaction, Bill } from '../types';
import { getCategoryIcon } from '../utils/categoryIcons';

const formatCurrency = (amount: number) =>
  amount.toLocaleString('fi-FI', { style: 'currency', currency: 'EUR' });

const formatDate = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString('fi-FI', { day: 'numeric', month: 'short' });

function AnimatedBalance({ value, style }: { value: number; style: any }) {
  const anim = useRef(new Animated.Value(value)).current;
  const [displayed, setDisplayed] = useState(value);
  const prevValue = useRef(value);

  useEffect(() => {
    if (prevValue.current === value) return;
    prevValue.current = value;
    const id = anim.addListener(({ value: v }) => setDisplayed(v));
    Animated.timing(anim, {
      toValue: value,
      duration: 750,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start(() => anim.removeListener(id));
  }, [value]);

  return <Text style={style}>{formatCurrency(displayed)}</Text>;
}

function TransactionItem({
  item,
  colors,
  index,
}: {
  item: Transaction;
  colors: ColorScheme;
  index: number;
}) {
  const isIncome = item.type === 'income';
  const opacity = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(-16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 320,
        delay: 300 + index * 65,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(translateX, {
        toValue: 0,
        duration: 320,
        delay: 300 + index * 65,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        itemStyles.item,
        { backgroundColor: colors.surface, opacity, transform: [{ translateX }] },
      ]}
    >
      <View
        style={[
          itemStyles.iconBox,
          { backgroundColor: isIncome ? colors.incomeLight : colors.expenseLight },
        ]}
      >
        <Text style={itemStyles.iconEmoji}>{getCategoryIcon(item.category)}</Text>
      </View>
      <View style={itemStyles.info}>
        <Text
          style={[itemStyles.description, { color: colors.textPrimary }]}
          numberOfLines={1}
        >
          {item.description}
        </Text>
        <Text style={[itemStyles.category, { color: colors.textSecondary }]}>
          {item.category}
        </Text>
      </View>
      <View style={itemStyles.right}>
        <Text style={[itemStyles.amount, { color: isIncome ? colors.income : colors.expense }]}>
          {isIncome ? '+' : '-'}
          {formatCurrency(item.amount)}
        </Text>
        <Text style={[itemStyles.date, { color: colors.textMuted }]}>
          {formatDate(item.date)}
        </Text>
      </View>
    </Animated.View>
  );
}

const itemStyles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconEmoji: { fontSize: 22 },
  info: { flex: 1 },
  description: { fontSize: 14, fontWeight: '600', letterSpacing: -0.1 },
  category: { fontSize: 12, marginTop: 2 },
  right: { alignItems: 'flex-end' },
  amount: { fontSize: 14, fontWeight: '700' },
  date: { fontSize: 11, marginTop: 2 },
});

function UpcomingBillItem({ bill, colors }: { bill: Bill; colors: ColorScheme }) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const due = new Date(bill.dueDate);
  due.setHours(0, 0, 0, 0);
  const diffDays = Math.round((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  const isOverdue = diffDays < 0;
  const isToday = diffDays === 0;
  const dotColor = isOverdue ? colors.expense : isToday ? '#F59E0B' : colors.primary;

  return (
    <View style={[upcomingStyles.row, { backgroundColor: colors.surface }]}>
      <View style={[upcomingStyles.dot, { backgroundColor: dotColor }]} />
      <View style={upcomingStyles.info}>
        <Text style={[upcomingStyles.name, { color: colors.textPrimary }]} numberOfLines={1}>
          {bill.name}
        </Text>
        <Text style={[upcomingStyles.date, { color: colors.textMuted }]}>
          {isOverdue
            ? `Erääntynyt ${Math.abs(diffDays)} pv sitten`
            : isToday
            ? 'Erääntyy tänään'
            : diffDays === 1
            ? 'Erääntyy huomenna'
            : `${diffDays} pv kuluttua`}
        </Text>
      </View>
      <Text style={[upcomingStyles.amount, { color: isOverdue ? colors.expense : colors.textPrimary }]}>
        {bill.amount.toLocaleString('fi-FI', { style: 'currency', currency: 'EUR' })}
      </Text>
    </View>
  );
}

const upcomingStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 12 },
  info: { flex: 1 },
  name: { fontSize: 14, fontWeight: '600' },
  date: { fontSize: 11, marginTop: 2 },
  amount: { fontSize: 13, fontWeight: '700' },
});

export default function DashboardScreen({ navigation }: { navigation: any }) {
  const { balance, totalIncome, totalExpenses, transactions } = useBudget();
  const { bills } = useBills();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const thisMonth = useMemo(() => {
    const now = new Date();
    return transactions.filter((t) => {
      const d = new Date(t.date);
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    });
  }, [transactions]);

  const hasOlderTransactions = useMemo(() => {
    const now = new Date();
    return transactions.some((t) => {
      const d = new Date(t.date);
      return d.getFullYear() < now.getFullYear() ||
        (d.getFullYear() === now.getFullYear() && d.getMonth() < now.getMonth());
    });
  }, [transactions]);

  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const upcomingBills = bills
    .filter((b) => !b.isPaid)
    .filter((b) => {
      const due = new Date(b.dueDate);
      due.setHours(0, 0, 0, 0);
      const diff = Math.round((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return diff <= 7;
    })
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const heroOpacity = useRef(new Animated.Value(0)).current;
  const heroTranslateY = useRef(new Animated.Value(-12)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(heroOpacity, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(heroTranslateY, {
        toValue: 0,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const spendingRatio = totalIncome > 0 ? Math.min(totalExpenses / totalIncome, 1) : 0;
  const isOverBudget = totalExpenses > totalIncome && totalIncome > 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Animated.View
          style={[
            styles.hero,
            { opacity: heroOpacity, transform: [{ translateY: heroTranslateY }] },
          ]}
        >
          <View style={styles.circle1} />
          <View style={styles.circle2} />

          <Text style={styles.heroLabel}>KOKONAISBUDJETTI</Text>
          <AnimatedBalance
            value={balance}
            style={[styles.balanceAmount, { color: balance >= 0 ? '#FFFFFF' : '#FCA5A5' }]}
          />
          <Text style={styles.heroMonth}>
            {new Date().toLocaleDateString('fi-FI', { month: 'long', year: 'numeric' })}
          </Text>

          {totalIncome > 0 && (
            <View style={styles.progressWrapper}>
              <View style={styles.progressBg}>
                <View style={{ flex: spendingRatio, backgroundColor: isOverBudget ? '#FCA5A5' : 'rgba(255,255,255,0.9)' }} />
                <View style={{ flex: Math.max(0, 1 - spendingRatio) }} />
              </View>
              <Text style={styles.progressText}>
                {isOverBudget
                  ? `Ylitetty ${formatCurrency(totalExpenses - totalIncome)}`
                  : `${(spendingRatio * 100).toFixed(0)} % budjetista käytetty`}
              </Text>
            </View>
          )}
        </Animated.View>

        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { backgroundColor: colors.surface }]}>
            <View style={[styles.cardAccent, { backgroundColor: colors.income }]} />
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Tulot</Text>
            <Text style={[styles.summaryAmount, { color: colors.income }]}>
              {formatCurrency(totalIncome)}
            </Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: colors.surface }]}>
            <View style={[styles.cardAccent, { backgroundColor: colors.expense }]} />
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Menot</Text>
            <Text style={[styles.summaryAmount, { color: colors.expense }]}>
              {formatCurrency(totalExpenses)}
            </Text>
          </View>
        </View>

        {upcomingBills.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Lähestyvät laskut
            </Text>
            {upcomingBills.map((bill) => (
              <UpcomingBillItem key={bill.id} bill={bill} colors={colors} />
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Tapahtumat tässä kuussa
          </Text>
          {thisMonth.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>💳</Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                Ei tapahtumia tässä kuussa.
              </Text>
              <Text style={[styles.emptySubtext, { color: colors.textMuted }]}>
                Lisää ensimmäinen tapahtuma + -välilehdeltä.
              </Text>
            </View>
          ) : (
            thisMonth.map((item, index) => (
              <TransactionItem key={item.id} item={item} colors={colors} index={index} />
            ))
          )}
          {hasOlderTransactions && (
            <TouchableOpacity
              style={[styles.olderBtn, { borderColor: colors.border, backgroundColor: colors.surface }]}
              onPress={() => navigation.navigate('Transactions')}
              activeOpacity={0.7}
            >
              <Text style={[styles.olderBtnText, { color: colors.primary }]}>Selaa vanhempia</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: ColorScheme) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scroll: { paddingBottom: 32 },
    hero: {
      backgroundColor: colors.primary,
      paddingHorizontal: 24,
      paddingTop: 28,
      paddingBottom: 48,
      alignItems: 'center',
      overflow: 'hidden',
    },
    circle1: {
      position: 'absolute',
      width: 240,
      height: 240,
      borderRadius: 120,
      backgroundColor: 'rgba(255,255,255,0.07)',
      top: -90,
      right: -60,
    },
    circle2: {
      position: 'absolute',
      width: 170,
      height: 170,
      borderRadius: 85,
      backgroundColor: 'rgba(255,255,255,0.05)',
      bottom: -70,
      left: -30,
    },
    heroLabel: {
      color: 'rgba(255,255,255,0.6)',
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 1.2,
      marginBottom: 10,
    },
    balanceAmount: {
      fontSize: 44,
      fontWeight: '700',
      letterSpacing: -1.5,
      color: '#FFF',
    },
    heroMonth: {
      color: 'rgba(255,255,255,0.6)',
      fontSize: 13,
      marginTop: 6,
      textTransform: 'capitalize',
    },
    progressWrapper: { width: '100%', marginTop: 22 },
    progressBg: {
      height: 4,
      backgroundColor: 'rgba(255,255,255,0.2)',
      borderRadius: 2,
      overflow: 'hidden',
      flexDirection: 'row',
      marginBottom: 8,
    },
    progressText: {
      color: 'rgba(255,255,255,0.65)',
      fontSize: 12,
      textAlign: 'center',
    },
    summaryRow: {
      flexDirection: 'row',
      marginHorizontal: 16,
      marginTop: -24,
      gap: 12,
    },
    summaryCard: {
      flex: 1,
      borderRadius: 18,
      padding: 16,
      paddingLeft: 20,
      shadowColor: '#000',
      shadowOpacity: 0.08,
      shadowRadius: 14,
      shadowOffset: { width: 0, height: 4 },
      elevation: 5,
      overflow: 'hidden',
    },
    cardAccent: {
      position: 'absolute',
      left: 0,
      top: 0,
      bottom: 0,
      width: 4,
    },
    summaryLabel: {
      fontSize: 11,
      fontWeight: '600',
      letterSpacing: 0.4,
      marginBottom: 6,
      textTransform: 'uppercase',
    },
    summaryAmount: { fontSize: 18, fontWeight: '700', letterSpacing: -0.5 },
    section: { marginTop: 26, paddingHorizontal: 16 },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '700',
      marginBottom: 14,
      letterSpacing: -0.3,
    },
    emptyState: { alignItems: 'center', paddingVertical: 40 },
    emptyIcon: { fontSize: 44, marginBottom: 12 },
    emptyText: { fontSize: 16, fontWeight: '600' },
    emptySubtext: { fontSize: 13, marginTop: 6, textAlign: 'center', lineHeight: 20 },
    olderBtn: {
      marginTop: 8,
      borderWidth: 1,
      borderRadius: 14,
      paddingVertical: 13,
      alignItems: 'center',
    },
    olderBtnText: { fontSize: 14, fontWeight: '600' },
  });
