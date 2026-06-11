import React, { useState, useMemo, useRef } from 'react';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBills } from '../context/BillsContext';
import { useTheme } from '../context/ThemeContext';
import { ColorScheme } from '../constants/colors';
import CalendarModal from '../components/CalendarModal';

const formatDisplayDate = (date: Date): string =>
  date.toLocaleDateString('fi-FI', { day: 'numeric', month: 'long', year: 'numeric' });

function Field({
  label,
  colors,
  children,
}: {
  label: string;
  colors: ColorScheme;
  children: React.ReactNode;
}) {
  return (
    <View style={fieldStyles.group}>
      <Text style={[fieldStyles.label, { color: colors.textSecondary }]}>{label}</Text>
      {children}
    </View>
  );
}

const fieldStyles = StyleSheet.create({
  group: { marginHorizontal: 16, marginBottom: 18 },
  label: { fontSize: 11, fontWeight: '700', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.8 },
});

export default function AddBillScreen() {
  const { addBill } = useBills();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDateObj, setDueDateObj] = useState<Date | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [bankAccount, setBankAccount] = useState('');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [referenceMessage, setReferenceMessage] = useState('');

  const submitScale = useRef(new Animated.Value(1)).current;

  const inputStyle = [
    styles.input,
    { backgroundColor: colors.surface, color: colors.textPrimary, borderColor: colors.border },
  ];

  const handleSubmit = async () => {
    if (!name.trim()) { Alert.alert('Virhe', 'Anna laskun nimi.'); return; }
    const numAmount = parseFloat(amount.replace(',', '.'));
    if (isNaN(numAmount) || numAmount <= 0) { Alert.alert('Virhe', 'Syötä kelvollinen summa.'); return; }
    if (!dueDateObj) { Alert.alert('Virhe', 'Valitse eräpäivä.'); return; }
    if (!bankAccount.trim()) { Alert.alert('Virhe', 'Anna pankkitilinumero.'); return; }

    Animated.sequence([
      Animated.spring(submitScale, { toValue: 0.94, useNativeDriver: true, speed: 60, bounciness: 0 }),
      Animated.spring(submitScale, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 10 }),
    ]).start();

    await addBill({
      name: name.trim(),
      amount: numAmount,
      dueDate: dueDateObj.toISOString(),
      bankAccount: bankAccount.trim().replace(/\s/g, '').toUpperCase(),
      referenceNumber: referenceNumber.trim(),
      referenceMessage: referenceMessage.trim(),
    });

    setName('');
    setAmount('');
    setDueDateObj(null);
    setBankAccount('');
    setReferenceNumber('');
    setReferenceMessage('');
    Alert.alert('Lisätty!', 'Lasku lisätty onnistuneesti.');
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
            <Text style={styles.title}>Lisää lasku</Text>
          </View>

          <Field label="Laskun nimi" colors={colors}>
            <TextInput
              style={inputStyle}
              value={name}
              onChangeText={setName}
              placeholder="Esim. Sähkölasku"
              placeholderTextColor={colors.textMuted}
            />
          </Field>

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

          <Field label="Eräpäivä" colors={colors}>
            <TouchableOpacity
              style={[styles.dateBtn, { backgroundColor: colors.surface, borderColor: dueDateObj ? colors.primary : colors.border }]}
              onPress={() => setCalendarOpen(true)}
              activeOpacity={0.7}
            >
              <Text style={{ fontSize: 15, color: dueDateObj ? colors.textPrimary : colors.textMuted }}>
                {dueDateObj ? formatDisplayDate(dueDateObj) : 'Valitse päivämäärä'}
              </Text>
              <Text style={{ fontSize: 16, color: colors.primary }}>📅</Text>
            </TouchableOpacity>
          </Field>

          <CalendarModal
            visible={calendarOpen}
            selected={dueDateObj}
            onConfirm={(date) => { setDueDateObj(date); setCalendarOpen(false); }}
            onDismiss={() => setCalendarOpen(false)}
            colors={colors}
          />

          <Field label="Pankkitilinumero (IBAN)" colors={colors}>
            <TextInput
              style={inputStyle}
              value={bankAccount}
              onChangeText={(t) => setBankAccount(t.toUpperCase())}
              placeholder="FI00 0000 0000 0000 00"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="characters"
            />
          </Field>

          <Field label="Viitenumero" colors={colors}>
            <TextInput
              style={inputStyle}
              value={referenceNumber}
              onChangeText={setReferenceNumber}
              placeholder="Esim. 1234 56789"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
            />
          </Field>

          <Field label="Viiteviesti (valinnainen)" colors={colors}>
            <TextInput
              style={inputStyle}
              value={referenceMessage}
              onChangeText={setReferenceMessage}
              placeholder="Vapaamuotoinen viesti"
              placeholderTextColor={colors.textMuted}
            />
          </Field>

          <Animated.View style={{ transform: [{ scale: submitScale }] }}>
            <TouchableOpacity
              style={[styles.submitBtn, { backgroundColor: colors.primary }]}
              onPress={handleSubmit}
              activeOpacity={0.85}
            >
              <Text style={styles.submitBtnLabel}>Lisää lasku</Text>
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
    amountContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 24,
      paddingHorizontal: 20,
    },
    currencySymbol: { fontSize: 36, fontWeight: '700', marginRight: 6 },
    amountInput: { fontSize: 52, fontWeight: '700', minWidth: 120, textAlign: 'left' },
    input: {
      borderRadius: 14,
      padding: 14,
      fontSize: 15,
      borderWidth: 1,
    },
    dateBtn: {
      borderRadius: 14,
      padding: 14,
      borderWidth: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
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
