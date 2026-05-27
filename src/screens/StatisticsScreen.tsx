import React, { useMemo, useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated, Easing } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBudget } from '../context/BudgetContext';
import { useTheme } from '../context/ThemeContext';
import { ColorScheme } from '../constants/colors';

const MONTH_LABELS = ['Tam', 'Hel', 'Maa', 'Huh', 'Tou', 'Kes', 'Hei', 'Elo', 'Syy', 'Lok', 'Mar', 'Jou'];
const CHART_COLORS = ['#6C63FF', '#22C55E', '#EF4444', '#F59E0B', '#3B82F6', '#EC4899', '#8B5CF6', '#14B8A6'];

const formatCurrency = (amount: number) =>
  amount.toLocaleString('fi-FI', { style: 'currency', currency: 'EUR' });

type StatsTab = 'monthly' | 'categories';

function AnimatedBar({
  targetRatio,
  color,
  delay = 0,
}: {
  targetRatio: number;
  color: string;
  delay?: number;
}) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    anim.setValue(0);
    Animated.timing(anim, {
      toValue: targetRatio,
      duration: 600,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [targetRatio]);

  const width = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', `${Math.max(targetRatio * 100, 0)}%`],
  });

  return (
    <Animated.View
      style={{
        height: '100%',
        width,
        backgroundColor: color,
        borderRadius: 6,
        minWidth: targetRatio > 0 ? 4 : 0,
      }}
    />
  );
}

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
            activeOpacity={0.7}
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
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Ei vielä tapahtumia.
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.textMuted }]}>
              Lisää tapahtumia nähdäksesi tilastot.
            </Text>
          </View>
        )}

        {hasData && tab === 'monthly' && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Tulot vs. Menot</Text>
            <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
              Viimeiset 6 kuukautta
            </Text>

            <View style={styles.legend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: colors.income }]} />
                <Text style={[styles.legendLabel, { color: colors.textSecondary }]}>Tulot</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: colors.expense }]} />
                <Text style={[styles.legendLabel, { color: colors.textSecondary }]}>Menot</Text>
              </View>
            </View>

            {monthlyData.map((d, i) => (
              <View key={i} style={styles.barGroup}>
                <Text style={[styles.barMonthLabel, { color: colors.textSecondary }]}>
                  {d.label}
                </Text>
                <View style={[styles.barTrack, { backgroundColor: colors.border }]}>
                  <AnimatedBar
                    targetRatio={d.income / maxMonthly}
                    color={colors.income}
                    delay={i * 60}
                  />
                </View>
                <View style={[styles.barTrack, { backgroundColor: colors.border }]}>
                  <AnimatedBar
                    targetRatio={d.expense / maxMonthly}
                    color={colors.expense}
                    delay={i * 60 + 30}
                  />
                </View>
                {(d.income > 0 || d.expense > 0) && (
                  <View style={styles.barValues}>
                    {d.income > 0 && (
                      <Text style={[styles.barValueText, { color: colors.income }]}>
                        +{formatCurrency(d.income)}
                      </Text>
                    )}
                    {d.expense > 0 && (
                      <Text style={[styles.barValueText, { color: colors.expense }]}>
                        -{formatCurrency(d.expense)}
                      </Text>
                    )}
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {hasData && tab === 'categories' && categoryData.length === 0 && (
          <View style={styles.card}>
            <Text style={[styles.emptyText, { color: colors.textSecondary, textAlign: 'center', paddingVertical: 20 }]}>
              Ei menotapahtumia.
            </Text>
          </View>
        )}

        {hasData && tab === 'categories' && categoryData.length > 0 && (
          <>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Menot kategorioittain</Text>
              <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
                Yhteensä {formatCurrency(totalExpenses)}
              </Text>

              {categoryData.map((d, i) => {
                const pct = totalExpenses > 0 ? (d.amount / totalExpenses) * 100 : 0;
                const color = CHART_COLORS[i % CHART_COLORS.length];
                return (
                  <View key={d.cat} style={styles.catRow}>
                    <View style={styles.catHeader}>
                      <View style={[styles.catDot, { backgroundColor: color }]} />
                      <Text style={[styles.catName, { color: colors.textPrimary }]}>{d.cat}</Text>
                      <Text style={[styles.catPct, { color: colors.textSecondary }]}>
                        {pct.toFixed(0)}%
                      </Text>
                      <Text style={[styles.catAmount, { color: colors.textPrimary }]}>
                        {formatCurrency(d.amount)}
                      </Text>
                    </View>
                    <View style={[styles.catBarBg, { backgroundColor: colors.border }]}>
                      <AnimatedBar
                        targetRatio={d.amount / maxCategory}
                        color={color}
                        delay={i * 80}
                      />
                    </View>
                  </View>
                );
              })}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Eniten kuluttavat</Text>
              {categoryData.slice(0, 3).map((d, i) => {
                const medals = ['🥇', '🥈', '🥉'];
                const pct = totalExpenses > 0 ? (d.amount / totalExpenses) * 100 : 0;
                return (
                  <View
                    key={d.cat}
                    style={[
                      styles.topRow,
                      i < 2 && { borderBottomWidth: 1, borderBottomColor: colors.border },
                    ]}
                  >
                    <Text style={styles.topMedal}>{medals[i]}</Text>
                    <View style={styles.topInfo}>
                      <Text style={[styles.topName, { color: colors.textPrimary }]}>{d.cat}</Text>
                      <Text style={[styles.topPct, { color: colors.textMuted }]}>
                        {pct.toFixed(0)} % kaikista menoista
                      </Text>
                    </View>
                    <Text style={[styles.topAmount, { color: colors.expense }]}>
                      {formatCurrency(d.amount)}
                    </Text>
                  </View>
                );
              })}
            </View>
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
    title: { fontSize: 24, fontWeight: '700', color: colors.textPrimary, letterSpacing: -0.5 },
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
      borderRadius: 18,
      padding: 18,
      marginBottom: 16,
      shadowColor: '#000',
      shadowOpacity: 0.06,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 3 },
      elevation: 4,
    },
    cardTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.textPrimary,
      letterSpacing: -0.2,
    },
    cardSubtitle: { fontSize: 12, marginTop: 2, marginBottom: 16 },
    legend: { flexDirection: 'row', gap: 16, marginBottom: 14 },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    legendDot: { width: 10, height: 10, borderRadius: 5 },
    legendLabel: { fontSize: 12 },
    barGroup: { marginBottom: 14 },
    barMonthLabel: { fontSize: 12, fontWeight: '600', marginBottom: 5 },
    barTrack: {
      height: 14,
      borderRadius: 7,
      overflow: 'hidden',
      marginBottom: 4,
    },
    barValues: { flexDirection: 'row', gap: 12, marginTop: 2 },
    barValueText: { fontSize: 11, fontWeight: '600' },
    catRow: { marginBottom: 14 },
    catHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 7 },
    catDot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
    catName: { flex: 1, fontSize: 14, fontWeight: '600' },
    catPct: { fontSize: 12, marginRight: 8 },
    catAmount: { fontSize: 14, fontWeight: '700' },
    catBarBg: { height: 10, borderRadius: 5, overflow: 'hidden' },
    topRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
    topMedal: { fontSize: 22, marginRight: 12 },
    topInfo: { flex: 1 },
    topName: { fontSize: 14, fontWeight: '600' },
    topPct: { fontSize: 11, marginTop: 2 },
    topAmount: { fontSize: 15, fontWeight: '700' },
    emptyState: { alignItems: 'center', paddingTop: 60 },
    emptyIcon: { fontSize: 48, marginBottom: 12 },
    emptyText: { fontSize: 16, fontWeight: '600' },
    emptySubtext: { fontSize: 13, marginTop: 6, textAlign: 'center' },
  });
