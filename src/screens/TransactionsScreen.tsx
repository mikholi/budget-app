import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
  Animated,
  Easing,
  LayoutAnimation,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBudget } from '../context/BudgetContext';
import { useTheme } from '../context/ThemeContext';
import { ColorScheme } from '../constants/colors';
import { Transaction, TransactionType } from '../types';
import { getCategoryIcon } from '../utils/categoryIcons';

const formatCurrency = (amount: number) =>
  amount.toLocaleString('fi-FI', { style: 'currency', currency: 'EUR' });

const formatDate = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString('fi-FI', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

function TransactionItem({
  item,
  onDelete,
  colors,
  index,
}: {
  item: Transaction;
  onDelete: (id: string) => void;
  colors: ColorScheme;
  index: number;
}) {
  const isIncome = item.type === 'income';
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        delay: Math.min(index * 50, 250),
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 300,
        delay: Math.min(index * 50, 250),
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const onPressIn = () =>
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 50, bounciness: 0 }).start();

  const onPressOut = () =>
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 5 }).start();

  const handleLongPress = () => {
    Animated.sequence([
      Animated.spring(scale, { toValue: 0.95, useNativeDriver: true, speed: 60, bounciness: 0 }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 4 }),
    ]).start();
    Alert.alert('Poista tapahtuma', `Haluatko poistaa "${item.description}"?`, [
      { text: 'Peruuta', style: 'cancel' },
      {
        text: 'Poista',
        style: 'destructive',
        onPress: () => {
          LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
          onDelete(item.id);
        },
      },
    ]);
  };

  return (
    <Animated.View
      style={{
        opacity,
        transform: [{ scale }, { translateY }],
      }}
    >
      <TouchableOpacity
        style={[itemStyles.item, { backgroundColor: colors.surface, borderColor: colors.border }]}
        onLongPress={handleLongPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        activeOpacity={1}
        delayLongPress={400}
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
          <Text style={[itemStyles.description, { color: colors.textPrimary }]} numberOfLines={1}>
            {item.description}
          </Text>
          <Text style={[itemStyles.meta, { color: colors.textSecondary }]}>
            {item.category} · {formatDate(item.date)}
          </Text>
        </View>
        <Text style={[itemStyles.amount, { color: isIncome ? colors.income : colors.expense }]}>
          {isIncome ? '+' : '-'}
          {formatCurrency(item.amount)}
        </Text>
      </TouchableOpacity>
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
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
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
  info: { flex: 1, marginRight: 8 },
  description: { fontSize: 14, fontWeight: '600', letterSpacing: -0.1 },
  meta: { fontSize: 11, marginTop: 3 },
  amount: { fontSize: 14, fontWeight: '700' },
});

type FilterType = 'all' | TransactionType;

export default function TransactionsScreen() {
  const { transactions, deleteTransaction } = useBudget();
  const { colors } = useTheme();
  const [filter, setFilter] = useState<FilterType>('all');
  const [search, setSearch] = useState('');
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const searchBorderAnim = useRef(new Animated.Value(0)).current;

  const onSearchFocus = () => {
    Animated.timing(searchBorderAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const onSearchBlur = () => {
    Animated.timing(searchBorderAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const searchBorderColor = searchBorderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.border, colors.primary],
  });

  const filtered = useMemo(() => {
    let result = filter === 'all' ? transactions : transactions.filter((t) => t.type === filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)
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
        {transactions.length > 0 && (
          <Text style={styles.totalCount}>{transactions.length} tapahtumaa</Text>
        )}
      </View>

      <Animated.View style={[styles.searchBox, { borderColor: searchBorderColor }]}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={[styles.searchInput, { color: colors.textPrimary }]}
          value={search}
          onChangeText={setSearch}
          placeholder="Hae kuvauksella tai kategorialla..."
          placeholderTextColor={colors.textMuted}
          clearButtonMode="while-editing"
          onFocus={onSearchFocus}
          onBlur={onSearchBlur}
        />
      </Animated.View>

      <View style={styles.filterRow}>
        {filters.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterBtn, filter === f.key && styles.filterBtnActive]}
            onPress={() => setFilter(f.key)}
            activeOpacity={0.7}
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
        renderItem={({ item, index }) => (
          <TransactionItem
            item={item}
            onDelete={deleteTransaction}
            colors={colors}
            index={index}
          />
        )}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>
              {search.trim() ? '🔍' : '📋'}
            </Text>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {search.trim() ? 'Ei hakutuloksia.' : 'Ei tapahtumia.'}
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.textMuted }]}>
              {search.trim()
                ? 'Kokeile eri hakusanaa.'
                : 'Pitkä painallus poistaa tapahtuman.'}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const makeStyles = (colors: ColorScheme) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      flexDirection: 'row',
      alignItems: 'baseline',
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 12,
      gap: 8,
    },
    title: { fontSize: 24, fontWeight: '700', color: colors.textPrimary, letterSpacing: -0.5 },
    totalCount: { fontSize: 13, color: colors.textMuted },
    searchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: 16,
      marginBottom: 10,
      backgroundColor: colors.surface,
      borderRadius: 14,
      borderWidth: 1.5,
      paddingHorizontal: 12,
      paddingVertical: 10,
    },
    searchIcon: { fontSize: 14, marginRight: 8 },
    searchInput: { flex: 1, fontSize: 14, paddingVertical: 0 },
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
    resultCount: { marginLeft: 'auto', fontSize: 12, color: colors.textMuted, fontWeight: '500' },
    list: { paddingHorizontal: 16, paddingBottom: 24 },
    empty: { alignItems: 'center', paddingTop: 60 },
    emptyIcon: { fontSize: 44, marginBottom: 12 },
    emptyText: { fontSize: 16, fontWeight: '600' },
    emptySubtext: { fontSize: 13, marginTop: 6, textAlign: 'center' },
  });
