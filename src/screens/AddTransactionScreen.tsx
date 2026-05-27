import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Easing,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBudget } from '../context/BudgetContext';
import { useTheme } from '../context/ThemeContext';
import { ColorScheme } from '../constants/colors';
import { TransactionType } from '../types';
import { getCategoryIcon } from '../utils/categoryIcons';

const INCOME_CATEGORIES = ['Palkka', 'Freelance', 'Sijoitukset', 'Lahja', 'Muu'];
const EXPENSE_CATEGORIES = ['Ruoka', 'Asuminen', 'Liikenne', 'Viihde', 'Terveys', 'Vaatteet', 'Muu'];

function CategoryChip({
  label,
  selected,
  onPress,
  colors,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  colors: ColorScheme;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.spring(scale, { toValue: 0.88, useNativeDriver: true, speed: 60, bounciness: 0 }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 8 }),
    ]).start();
    onPress();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        style={[
          chipStyles.chip,
          { backgroundColor: colors.surface, borderColor: colors.border },
          selected && { backgroundColor: colors.primary, borderColor: colors.primary },
        ]}
        onPress={handlePress}
        activeOpacity={0.8}
      >
        <Text style={chipStyles.emoji}>{getCategoryIcon(label)}</Text>
        <Text style={[chipStyles.label, { color: selected ? '#FFF' : colors.textSecondary }]}>
          {label}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const chipStyles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 22,
    borderWidth: 1,
    gap: 5,
  },
  emoji: { fontSize: 14 },
  label: { fontSize: 13, fontWeight: '600' },
});

export default function AddTransactionScreen() {
  const { addTransaction } = useBudget();
  const { colors } = useTheme();
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [selectorWidth, setSelectorWidth] = useState(0);
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const slideAnim = useRef(new Animated.Value(0)).current;
  const submitScale = useRef(new Animated.Value(1)).current;

  const switchType = (newType: TransactionType) => {
    if (newType === type) return;
    setType(newType);
    setCategory('');
    Animated.spring(slideAnim, {
      toValue: newType === 'income' ? 1 : 0,
      useNativeDriver: true,
      tension: 110,
      friction: 10,
    }).start();
  };

  const pillWidth = selectorWidth > 0 ? (selectorWidth - 8) / 2 : 0;
  const translateX = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [4, pillWidth + 4],
  });

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleSubmit = () => {
    const numAmount = parseFloat(amount.replace(',', '.'));
    if (!description.trim()) { Alert.alert('Virhe', 'Lisää kuvaus.'); return; }
    if (isNaN(numAmount) || numAmount <= 0) { Alert.alert('Virhe', 'Syötä kelvollinen summa.'); return; }
    if (!category) { Alert.alert('Virhe', 'Valitse kategoria.'); return; }

    Animated.sequence([
      Animated.spring(submitScale, { toValue: 0.94, useNativeDriver: true, speed: 60, bounciness: 0 }),
      Animated.spring(submitScale, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 10 }),
    ]).start();

    addTransaction({
      type,
      amount: numAmount,
      description: description.trim(),
      category,
      date: new Date().toISOString(),
    });

    setAmount('');
    setDescription('');
    setCategory('');
    Alert.alert('Lisätty!', 'Tapahtuma lisätty onnistuneesti.');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={styles.title}>Lisää tapahtuma</Text>
          </View>

          {/* Sliding type selector */}
          <View
            style={[styles.typeSelector, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onLayout={(e) => setSelectorWidth(e.nativeEvent.layout.width)}
          >
            {pillWidth > 0 && (
              <Animated.View
                style={[
                  styles.typePill,
                  {
                    width: pillWidth,
                    backgroundColor: type === 'expense' ? colors.expense : colors.income,
                    transform: [{ translateX }],
                  },
                ]}
              />
            )}
            <TouchableOpacity style={styles.typeBtn} onPress={() => switchType('expense')} activeOpacity={0.7}>
              <Text style={[styles.typeBtnLabel, { color: type === 'expense' ? '#FFF' : colors.textSecondary }]}>
                Meno
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.typeBtn} onPress={() => switchType('income')} activeOpacity={0.7}>
              <Text style={[styles.typeBtnLabel, { color: type === 'income' ? '#FFF' : colors.textSecondary }]}>
                Tulo
              </Text>
            </TouchableOpacity>
          </View>

          {/* Amount input */}
          <View style={styles.amountContainer}>
            <Text style={[styles.currencySymbol, { color: colors.textPrimary }]}>€</Text>
            <TextInput
              style={[styles.amountInput, { color: colors.textPrimary }]}
              value={amount}
              onChangeText={setAmount}
              placeholder="0,00"
              placeholderTextColor={colors.textMuted}
              keyboardType="decimal-pad"
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Kuvaus</Text>
            <TextInput
              style={[styles.textInput, {
                backgroundColor: colors.surface,
                color: colors.textPrimary,
                borderColor: colors.border,
              }]}
              value={description}
              onChangeText={setDescription}
              placeholder="Esim. Ruokaostokset"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Kategoria</Text>
            <View style={styles.categoryGrid}>
              {categories.map((cat) => (
                <CategoryChip
                  key={cat}
                  label={cat}
                  selected={category === cat}
                  onPress={() => setCategory(cat)}
                  colors={colors}
                />
              ))}
            </View>
          </View>

          <Animated.View style={{ transform: [{ scale: submitScale }] }}>
            <TouchableOpacity
              style={[styles.submitBtn, { backgroundColor: colors.primary }]}
              onPress={handleSubmit}
              activeOpacity={0.85}
            >
              <Text style={styles.submitBtnLabel}>Lisää tapahtuma</Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: ColorScheme) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scroll: { paddingBottom: 40 },
    header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 20 },
    title: { fontSize: 24, fontWeight: '700', color: colors.textPrimary, letterSpacing: -0.5 },
    typeSelector: {
      flexDirection: 'row',
      marginHorizontal: 16,
      borderRadius: 14,
      padding: 4,
      marginBottom: 24,
      borderWidth: 1,
      position: 'relative',
    },
    typePill: {
      position: 'absolute',
      top: 4,
      height: 38,
      borderRadius: 10,
    },
    typeBtn: { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center', zIndex: 1 },
    typeBtnLabel: { fontSize: 15, fontWeight: '700' },
    amountContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 28,
      paddingHorizontal: 20,
    },
    currencySymbol: { fontSize: 36, fontWeight: '700', marginRight: 6 },
    amountInput: { fontSize: 52, fontWeight: '700', minWidth: 120, textAlign: 'left' },
    fieldGroup: { marginHorizontal: 16, marginBottom: 22 },
    fieldLabel: {
      fontSize: 11,
      fontWeight: '700',
      marginBottom: 10,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
    },
    textInput: {
      borderRadius: 14,
      padding: 14,
      fontSize: 15,
      borderWidth: 1,
    },
    categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    submitBtn: {
      marginHorizontal: 16,
      marginTop: 8,
      borderRadius: 16,
      paddingVertical: 17,
      alignItems: 'center',
      shadowColor: colors.primary,
      shadowOpacity: 0.4,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 5 },
      elevation: 6,
    },
    submitBtnLabel: { fontSize: 16, fontWeight: '700', color: '#FFFFFF', letterSpacing: 0.2 },
  });
