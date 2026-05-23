import React, { useState, useMemo } from 'react';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBudget } from '../context/BudgetContext';
import { useTheme } from '../context/ThemeContext';
import { ColorScheme } from '../constants/colors';
import { TransactionType } from '../types';

const INCOME_CATEGORIES = ['Palkka', 'Freelance', 'Sijoitukset', 'Lahja', 'Muu'];
const EXPENSE_CATEGORIES = ['Ruoka', 'Asuminen', 'Liikenne', 'Viihde', 'Terveys', 'Vaatteet', 'Muu'];

export default function AddTransactionScreen() {
  const { addTransaction } = useBudget();
  const { colors } = useTheme();
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleSubmit = () => {
    const numAmount = parseFloat(amount.replace(',', '.'));
    if (!description.trim()) {
      Alert.alert('Virhe', 'Lisää kuvaus.');
      return;
    }
    if (isNaN(numAmount) || numAmount <= 0) {
      Alert.alert('Virhe', 'Syötä kelvollinen summa.');
      return;
    }
    if (!category) {
      Alert.alert('Virhe', 'Valitse kategoria.');
      return;
    }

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

          <View style={[styles.typeSelector, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <TouchableOpacity
              style={[styles.typeBtn, type === 'expense' && { backgroundColor: colors.expense }]}
              onPress={() => { setType('expense'); setCategory(''); }}
            >
              <Text style={[styles.typeBtnLabel, { color: type === 'expense' ? '#FFFFFF' : colors.textSecondary }]}>
                Meno
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.typeBtn, type === 'income' && { backgroundColor: colors.income }]}
              onPress={() => { setType('income'); setCategory(''); }}
            >
              <Text style={[styles.typeBtnLabel, { color: type === 'income' ? '#FFFFFF' : colors.textSecondary }]}>
                Tulo
              </Text>
            </TouchableOpacity>
          </View>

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
              style={[styles.textInput, { backgroundColor: colors.surface, color: colors.textPrimary, borderColor: colors.border }]}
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
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryChip,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                    category === cat && { backgroundColor: colors.primary, borderColor: colors.primary },
                  ]}
                  onPress={() => setCategory(cat)}
                >
                  <Text
                    style={[
                      styles.categoryChipLabel,
                      { color: category === cat ? '#FFFFFF' : colors.textSecondary },
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} activeOpacity={0.85}>
            <Text style={styles.submitBtnLabel}>Lisää tapahtuma</Text>
          </TouchableOpacity>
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
    title: { fontSize: 24, fontWeight: '700', color: colors.textPrimary },
    typeSelector: {
      flexDirection: 'row',
      marginHorizontal: 16,
      borderRadius: 14,
      padding: 4,
      marginBottom: 24,
      borderWidth: 1,
    },
    typeBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
    typeBtnLabel: { fontSize: 15, fontWeight: '600' },
    amountContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 28,
      paddingHorizontal: 20,
    },
    currencySymbol: { fontSize: 36, fontWeight: '700', marginRight: 6 },
    amountInput: { fontSize: 48, fontWeight: '700', minWidth: 120, textAlign: 'left' },
    fieldGroup: { marginHorizontal: 16, marginBottom: 20 },
    fieldLabel: {
      fontSize: 13,
      fontWeight: '600',
      marginBottom: 8,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    textInput: {
      borderRadius: 12,
      padding: 14,
      fontSize: 15,
      borderWidth: 1,
    },
    categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    categoryChip: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
      borderWidth: 1,
    },
    categoryChipLabel: { fontSize: 13, fontWeight: '600' },
    submitBtn: {
      marginHorizontal: 16,
      marginTop: 8,
      backgroundColor: colors.primary,
      borderRadius: 14,
      paddingVertical: 16,
      alignItems: 'center',
      shadowColor: colors.primary,
      shadowOpacity: 0.35,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
      elevation: 5,
    },
    submitBtnLabel: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  });
