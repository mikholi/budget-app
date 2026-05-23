import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBudget } from '../context/BudgetContext';
import { useTheme } from '../context/ThemeContext';
import { ColorScheme } from '../constants/colors';
import { Transaction, TransactionType } from '../types';

const formatCurrency = (amount: number) =>
  amount.toLocaleString('fi-FI', { style: 'currency', currency: 'EUR' });

const formatDate = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString('fi-FI', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

type FilterType = 'all' | TransactionType;

function TransactionItem({
  item,
  onDelete,
  colors,
}: {
  item: Transaction;
  onDelete: (id: string) => void;
  colors: ColorScheme;
}) {
  const isIncome = item.type === 'income';

  const handleLongPress = () => {
    Alert.alert('Poista tapahtuma', `Haluatko poistaa "${item.description}"?`, [
      { text: 'Peruuta', style: 'cancel' },
      { text: 'Poista', style: 'destructive', onPress: () => onDelete(item.id) },
    ]);
  };

  return (
    <TouchableOpacity
      style={[itemStyles.item, { backgroundColor: colors.surface, borderColor: colors.border }]}
      onLongPress={handleLongPress}
      activeOpacity={0.7}
    >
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
    </TouchableOpacity>
  );
}

const itemStyles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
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

export default function TransactionsScreen() {
  const { transactions, deleteTransaction } = useBudget();
  const { colors } = useTheme();
  const [filter, setFilter] = useState<FilterType>('all');
  const [search, setSearch] = useState('');
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const filtered = useMemo(() => {
    let result = filter === 'all' ? transactions : transactions.filter((t) => t.type === filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
      );
    }
    return result;
  }, [transactions, filter, search]);

  const filters: { key: FilterType; label: string }[] = [
    { key: 'all', label: 'Kaikki' },
    { key: 'income', label: 'Tulot' },
    { key: 'expense', label: 'Menot' },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Tapahtumat</Text>
      </View>

      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Hae kuvauksella tai kategorialla..."
          placeholderTextColor={colors.textMuted}
          clearButtonMode="while-editing"
        />
      </View>

      <View style={styles.filterRow}>
        {filters.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterBtn, filter === f.key && styles.filterBtnActive]}
            onPress={() => setFilter(f.key)}
          >
            <Text style={[styles.filterLabel, filter === f.key && styles.filterLabelActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
        {filtered.length > 0 && (
          <Text style={styles.resultCount}>{filtered.length} kpl</Text>
        )}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TransactionItem item={item} onDelete={deleteTransaction} colors={colors} />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              {search.trim() ? 'Ei hakutuloksia.' : 'Ei tapahtumia.'}
            </Text>
            <Text style={styles.emptySubtext}>Pitkä painallus poistaa tapahtuman.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const makeStyles = (colors: ColorScheme) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 8 },
    title: { fontSize: 24, fontWeight: '700', color: colors.textPrimary },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: 16,
      marginBottom: 10,
      backgroundColor: colors.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 12,
      paddingVertical: 8,
    },
    searchIcon: { fontSize: 15, marginRight: 8 },
    searchInput: {
      flex: 1,
      fontSize: 14,
      color: colors.textPrimary,
      paddingVertical: 0,
    },
    filterRow: {
      flexDirection: 'row',
      paddingHorizontal: 16,
      gap: 8,
      marginBottom: 12,
      alignItems: 'center',
    },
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
    resultCount: {
      marginLeft: 'auto',
      fontSize: 12,
      color: colors.textMuted,
      fontWeight: '500',
    },
    list: { paddingHorizontal: 16, paddingBottom: 24 },
    empty: { alignItems: 'center', paddingTop: 60 },
    emptyText: { fontSize: 16, fontWeight: '600', color: colors.textSecondary },
    emptySubtext: { fontSize: 13, color: colors.textMuted, marginTop: 6 },
  });
