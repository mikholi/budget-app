import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBudget } from '../context/BudgetContext';
import { useTheme } from '../context/ThemeContext';
import { ColorScheme } from '../constants/colors';
import { Transaction } from '../types';

const formatCurrency = (amount: number) =>
  amount.toLocaleString('fi-FI', { style: 'currency', currency: 'EUR' });

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('fi-FI', { day: 'numeric', month: 'short' });
};

function TransactionItem({ item, colors }: { item: Transaction; colors: ColorScheme }) {
  const isIncome = item.type === 'income';
  return (
    <View style={[itemStyles.item, { backgroundColor: colors.surface }]}>
      <View style={[itemStyles.iconBox, { backgroundColor: isIncome ? colors.incomeLight : colors.expenseLight }]}>
        <Text style={[itemStyles.iconText, { color: isIncome ? colors.income : colors.expense }]}>
          {isIncome ? '↑' : '↓'}
        </Text>
      </View>
      <View style={itemStyles.info}>
        <Text style={[itemStyles.description, { color: colors.textPrimary }]} numberOfLines={1}>
          {item.description}
        </Text>
        <Text style={[itemStyles.category, { color: colors.textSecondary }]}>{item.category}</Text>
      </View>
      <View style={itemStyles.right}>
        <Text style={[itemStyles.amount, { color: isIncome ? colors.income : colors.expense }]}>
          {isIncome ? '+' : '-'}{formatCurrency(item.amount)}
        </Text>
        <Text style={[itemStyles.date, { color: colors.textMuted }]}>{formatDate(item.date)}</Text>
      </View>
    </View>
  );
}

const itemStyles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  iconBox: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  iconText: { fontSize: 16, fontWeight: '700' },
  info: { flex: 1 },
  description: { fontSize: 14, fontWeight: '600' },
  category: { fontSize: 12, marginTop: 2 },
  right: { alignItems: 'flex-end' },
  amount: { fontSize: 14, fontWeight: '700' },
  date: { fontSize: 11, marginTop: 2 },
});

export default function DashboardScreen() {
  const { balance, totalIncome, totalExpenses, transactions } = useBudget();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const recent = transactions.slice(0, 5);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.heroCard}>
          <Text style={styles.heroLabel}>Kokonaisbudjetti</Text>
          <Text style={[styles.balanceAmount, { color: balance >= 0 ? '#FFFFFF' : '#FCA5A5' }]}>
            {formatCurrency(balance)}
          </Text>
          <Text style={styles.heroMonth}>
            {new Date().toLocaleDateString('fi-FI', { month: 'long', year: 'numeric' })}
          </Text>
        </View>

        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Tulot</Text>
            <Text style={[styles.summaryAmount, { color: colors.income }]}>
              {formatCurrency(totalIncome)}
            </Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Menot</Text>
            <Text style={[styles.summaryAmount, { color: colors.expense }]}>
              {formatCurrency(totalExpenses)}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Viimeisimmät tapahtumat</Text>
          {recent.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Ei vielä tapahtumia.</Text>
              <Text style={[styles.emptySubtext, { color: colors.textMuted }]}>
                Lisää ensimmäinen tapahtuma + -välilehdeltä.
              </Text>
            </View>
          ) : (
            recent.map((item) => <TransactionItem key={item.id} item={item} colors={colors} />)
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: ColorScheme) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scroll: { paddingBottom: 24 },
    heroCard: {
      backgroundColor: colors.primary,
      paddingHorizontal: 24,
      paddingTop: 24,
      paddingBottom: 40,
      alignItems: 'center',
    },
    heroLabel: { color: 'rgba(255,255,255,0.75)', fontSize: 14, fontWeight: '500', marginBottom: 8 },
    balanceAmount: { fontSize: 40, fontWeight: '700', letterSpacing: -1 },
    heroMonth: { color: 'rgba(255,255,255,0.65)', fontSize: 13, marginTop: 6, textTransform: 'capitalize' },
    summaryRow: { flexDirection: 'row', marginHorizontal: 16, marginTop: -20, gap: 12 },
    summaryCard: {
      flex: 1,
      borderRadius: 16,
      padding: 16,
      shadowColor: '#000',
      shadowOpacity: 0.06,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 2 },
      elevation: 3,
    },
    summaryLabel: { fontSize: 12, fontWeight: '500', marginBottom: 6 },
    summaryAmount: { fontSize: 18, fontWeight: '700' },
    section: { marginTop: 24, paddingHorizontal: 16 },
    sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
    emptyState: { alignItems: 'center', paddingVertical: 40 },
    emptyText: { fontSize: 16, fontWeight: '600' },
    emptySubtext: { fontSize: 13, marginTop: 6, textAlign: 'center' },
  });
