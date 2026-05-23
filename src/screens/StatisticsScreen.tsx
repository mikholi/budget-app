import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBudget } from '../context/BudgetContext';
import { useTheme } from '../context/ThemeContext';
import { ColorScheme } from '../constants/colors';

const MONTH_LABELS = ['Tam', 'Hel', 'Maa', 'Huh', 'Tou', 'Kes', 'Hei', 'Elo', 'Syy', 'Lok', 'Mar', 'Jou'];
const CHART_COLORS = ['#6C63FF', '#22C55E', '#EF4444', '#F59E0B', '#3B82F6', '#EC4899', '#8B5CF6', '#14B8A6'];

const formatCurrency = (amount: number) =>
  amount.toLocaleString('fi-FI', { style: 'currency', currency: 'EUR' });

type StatsTab = 'monthly' | 'categories';

export default function StatisticsScreen() {
  const { transactions } = useBudget();
  const { colors } = useTheme();
  const [tab, setTab] = useState<StatsTab>('monthly');
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const monthlyData = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
      const year = d.getFullYear();
      const month = d.getMonth();
      const monthTx = transactions.filter((t) => {
        const td = new Date(t.date);
        return td.getFullYear() === year && td.getMonth() === month;
      });
      const income = monthTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
      const expense = monthTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
      return { label: MONTH_LABELS[month], income, expense };
    });
  }, [transactions]);

  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => { map[t.category] = (map[t.category] || 0) + t.amount; });
    return Object.entries(map)
      .map(([cat, amount]) => ({ cat, amount }))
      .sort((a, b) => b.amount - a.amount);
  }, [transactions]);

  const totalExpenses = categoryData.reduce((s, d) => s + d.amount, 0);
  const maxMonthly = Math.max(...monthlyData.flatMap((d) => [d.income, d.expense]), 1);
  const maxCategory = categoryData.length > 0 ? categoryData[0].amount : 1;

  const hasData = transactions.length > 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Tilastot</Text>
      </View>

      <View style={styles.filterRow}>
        {([['monthly', 'Kuukausittain'], ['categories', 'Kategoriat']] as const).map(([key, label]) => (
          <TouchableOpacity
            key={key}
            style={[styles.filterBtn, tab === key && styles.filterBtnActive]}
            onPress={() => setTab(key)}
          >
            <Text style={[styles.filterLabel, tab === key && styles.filterLabelActive]}>
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {!hasData && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📊</Text>
            <Text style={styles.emptyText}>Ei vielä tapahtumia.</Text>
            <Text style={styles.emptySubtext}>Lisää tapahtumia nähdäksesi tilastot.</Text>
          </View>
        )}

        {hasData && tab === 'monthly' && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Tulot vs. Menot — viimeiset 6 kk</Text>
            <View style={styles.legend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: colors.income }]} />
                <Text style={styles.legendLabel}>Tulot</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: colors.expense }]} />
                <Text style={styles.legendLabel}>Menot</Text>
              </View>
            </View>

            {monthlyData.map((d, i) => (
              <View key={i} style={styles.barGroup}>
                <Text style={styles.barMonthLabel}>{d.label}</Text>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        width: `${(d.income / maxMonthly) * 100}%` as any,
                        backgroundColor: colors.income,
                      },
                    ]}
                  />
                  {d.income > 0 && (
                    <Text style={styles.barValueLabel}>{formatCurrency(d.income)}</Text>
                  )}
                </View>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        width: `${(d.expense / maxMonthly) * 100}%` as any,
                        backgroundColor: colors.expense,
                      },
                    ]}
                  />
                  {d.expense > 0 && (
                    <Text style={styles.barValueLabel}>{formatCurrency(d.expense)}</Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}

        {hasData && tab === 'categories' && (
          <>
            {categoryData.length === 0 ? (
              <View style={styles.card}>
                <Text style={styles.emptyText}>Ei menotapahtumia.</Text>
              </View>
            ) : (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Menot kategorioittain</Text>
                <Text style={styles.totalLabel}>Yhteensä {formatCurrency(totalExpenses)}</Text>

                {categoryData.map((d, i) => {
                  const pct = totalExpenses > 0 ? (d.amount / totalExpenses) * 100 : 0;
                  const color = CHART_COLORS[i % CHART_COLORS.length];
                  return (
                    <View key={d.cat} style={styles.catRow}>
                      <View style={styles.catHeader}>
                        <View style={[styles.catDot, { backgroundColor: color }]} />
                        <Text style={styles.catName}>{d.cat}</Text>
                        <Text style={styles.catPct}>{pct.toFixed(0)}%</Text>
                        <Text style={styles.catAmount}>{formatCurrency(d.amount)}</Text>
                      </View>
                      <View style={styles.catBarBg}>
                        <View
                          style={[
                            styles.catBarFill,
                            {
                              width: `${(d.amount / maxCategory) * 100}%` as any,
                              backgroundColor: color,
                            },
                          ]}
                        />
                      </View>
                    </View>
                  );
                })}
              </View>
            )}

            {categoryData.length > 0 && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Eniten kuluttavat kategoriat</Text>
                {categoryData.slice(0, 3).map((d, i) => {
                  const medals = ['🥇', '🥈', '🥉'];
                  return (
                    <View key={d.cat} style={styles.topRow}>
                      <Text style={styles.topMedal}>{medals[i]}</Text>
                      <Text style={styles.topName}>{d.cat}</Text>
                      <Text style={styles.topAmount}>{formatCurrency(d.amount)}</Text>
                    </View>
                  );
                })}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: ColorScheme) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
    title: { fontSize: 24, fontWeight: '700', color: colors.textPrimary },
    filterRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 12 },
    filterBtn: {
      paddingHorizontal: 16,
      paddingVertical: 7,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    filterBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    filterLabel: { fontSize: 13, fontWeight: '600', color: colors.textSecondary },
    filterLabelActive: { color: '#FFFFFF' },
    scroll: { padding: 16, paddingBottom: 40 },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
      shadowColor: '#000',
      shadowOpacity: 0.06,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 2 },
      elevation: 3,
    },
    cardTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.textPrimary,
      marginBottom: 4,
    },
    totalLabel: {
      fontSize: 12,
      color: colors.textSecondary,
      marginBottom: 16,
    },
    legend: { flexDirection: 'row', gap: 16, marginBottom: 16 },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    legendDot: { width: 10, height: 10, borderRadius: 5 },
    legendLabel: { fontSize: 12, color: colors.textSecondary },
    barGroup: { marginBottom: 10 },
    barMonthLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textSecondary,
      marginBottom: 4,
    },
    barTrack: {
      flexDirection: 'row',
      alignItems: 'center',
      height: 16,
      backgroundColor: colors.border,
      borderRadius: 8,
      overflow: 'hidden',
      marginBottom: 4,
    },
    barFill: { height: 16, borderRadius: 8, minWidth: 4 },
    barValueLabel: {
      position: 'absolute',
      right: 6,
      fontSize: 10,
      color: colors.textMuted,
    },
    catRow: { marginBottom: 12 },
    catHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
    catDot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
    catName: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.textPrimary },
    catPct: { fontSize: 12, color: colors.textSecondary, marginRight: 8 },
    catAmount: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
    catBarBg: {
      height: 8,
      backgroundColor: colors.border,
      borderRadius: 4,
      overflow: 'hidden',
    },
    catBarFill: { height: 8, borderRadius: 4 },
    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    topMedal: { fontSize: 20, marginRight: 10 },
    topName: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.textPrimary },
    topAmount: { fontSize: 14, fontWeight: '700', color: colors.expense },
    emptyState: { alignItems: 'center', paddingTop: 60 },
    emptyIcon: { fontSize: 48, marginBottom: 12 },
    emptyText: { fontSize: 16, fontWeight: '600', color: colors.textSecondary },
    emptySubtext: {
      fontSize: 13,
      color: colors.textMuted,
      marginTop: 6,
      textAlign: 'center',
    },
  });
