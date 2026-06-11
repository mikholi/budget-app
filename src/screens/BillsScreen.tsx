import React, { useMemo, useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Animated,
  Easing,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBills } from '../context/BillsContext';
import { useTheme } from '../context/ThemeContext';
import { ColorScheme } from '../constants/colors';
import { Bill } from '../types';
import CalendarModal from '../components/CalendarModal';

const formatCurrency = (amount: number) =>
  amount.toLocaleString('fi-FI', { style: 'currency', currency: 'EUR' });

const formatDate = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString('fi-FI', { day: 'numeric', month: 'short', year: 'numeric' });

const formatIBAN = (iban: string) =>
  iban.replace(/\s/g, '').replace(/(.{4})/g, '$1 ').trim();


type Urgency = 'overdue' | 'today' | 'soon' | 'upcoming' | 'paid';

function getUrgency(bill: Bill): Urgency {
  if (bill.isPaid) return 'paid';
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const due = new Date(bill.dueDate);
  due.setHours(0, 0, 0, 0);
  const diffDays = Math.round((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return 'overdue';
  if (diffDays === 0) return 'today';
  if (diffDays <= 3) return 'soon';
  return 'upcoming';
}

function urgencyColors(urgency: Urgency, colors: ColorScheme) {
  switch (urgency) {
    case 'overdue': return { bg: colors.expenseLight, text: colors.expense, dot: colors.expense };
    case 'today':   return { bg: '#FEF3C7', text: '#D97706', dot: '#F59E0B' };
    case 'soon':    return { bg: '#FEF9C3', text: '#CA8A04', dot: '#EAB308' };
    case 'upcoming': return { bg: colors.incomeLight, text: colors.income, dot: colors.income };
    case 'paid':    return { bg: colors.surface, text: colors.textMuted, dot: colors.textMuted };
  }
}

function urgencyLabel(urgency: Urgency, dueDate: string): string {
  if (urgency === 'paid') return 'Maksettu';
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);
  const diffDays = Math.round((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return `Erääntynyt ${Math.abs(diffDays)} pv sitten`;
  if (diffDays === 0) return 'Erääntyy tänään';
  if (diffDays === 1) return 'Erääntyy huomenna';
  return `Erääntyy ${diffDays} pv kuluttua`;
}

function BillItem({
  bill,
  colors,
  index,
  onPressAction,
}: {
  bill: Bill;
  colors: ColorScheme;
  index: number;
  onPressAction: (bill: Bill) => void;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(10)).current;
  const urgency = getUrgency(bill);
  const uc = urgencyColors(urgency, colors);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        delay: index * 55,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 300,
        delay: index * 55,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>
      <TouchableOpacity
        style={[
          itemStyles.card,
          { backgroundColor: colors.surface, opacity: bill.isPaid ? 0.65 : 1 },
        ]}
        onPress={() => onPressAction(bill)}
        activeOpacity={0.75}
      >
        <View style={[itemStyles.urgencyBar, { backgroundColor: uc.dot }]} />
        <View style={itemStyles.body}>
          <View style={itemStyles.topRow}>
            <Text
              style={[
                itemStyles.name,
                { color: colors.textPrimary, textDecorationLine: bill.isPaid ? 'line-through' : 'none' },
              ]}
              numberOfLines={1}
            >
              {bill.name}
            </Text>
            <Text style={[itemStyles.amount, { color: bill.isPaid ? colors.textMuted : uc.text }]}>
              {formatCurrency(bill.amount)}
            </Text>
          </View>
          <View style={itemStyles.bottomRow}>
            <View style={[itemStyles.badge, { backgroundColor: uc.bg }]}>
              <Text style={[itemStyles.badgeText, { color: uc.text }]}>
                {urgencyLabel(urgency, bill.dueDate)}
              </Text>
            </View>
            <Text style={[itemStyles.dateText, { color: colors.textMuted }]}>
              {formatDate(bill.dueDate)}
            </Text>
          </View>
          {!bill.isPaid && (
            <View style={itemStyles.detailRow}>
              <Text style={[itemStyles.detail, { color: colors.textSecondary }]} numberOfLines={1}>
                {formatIBAN(bill.bankAccount)}
              </Text>
              {bill.referenceNumber ? (
                <Text style={[itemStyles.detail, { color: colors.textMuted }]} numberOfLines={1}>
                  Viite: {bill.referenceNumber}
                </Text>
              ) : null}
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const itemStyles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: 16,
    marginBottom: 10,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  urgencyBar: { width: 4 },
  body: { flex: 1, padding: 14 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 15, fontWeight: '600', flex: 1, marginRight: 8 },
  amount: { fontSize: 15, fontWeight: '700' },
  bottomRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 8 },
  badge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  dateText: { fontSize: 11 },
  detailRow: { flexDirection: 'row', gap: 12, marginTop: 6 },
  detail: { fontSize: 12 },
});

function AddBillModal({
  visible,
  onClose,
  colors,
}: {
  visible: boolean;
  onClose: () => void;
  colors: ColorScheme;
}) {
  const { addBill } = useBills();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDateObj, setDueDateObj] = useState<Date | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [bankAccount, setBankAccount] = useState('');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [referenceMessage, setReferenceMessage] = useState('');

  const inputStyle = [
    modalStyles.input,
    { backgroundColor: colors.background, color: colors.textPrimary, borderColor: colors.border },
  ];

  const reset = () => {
    setName(''); setAmount(''); setDueDateObj(null);
    setBankAccount(''); setReferenceNumber(''); setReferenceMessage('');
  };

  const handleSubmit = async () => {
    if (!name.trim()) { Alert.alert('Virhe', 'Anna laskun nimi.'); return; }
    const numAmount = parseFloat(amount.replace(',', '.'));
    if (isNaN(numAmount) || numAmount <= 0) { Alert.alert('Virhe', 'Syötä kelvollinen summa.'); return; }
    if (!dueDateObj) { Alert.alert('Virhe', 'Valitse eräpäivä.'); return; }
    if (!bankAccount.trim()) { Alert.alert('Virhe', 'Anna pankkitilinumero.'); return; }

    await addBill({
      name: name.trim(),
      amount: numAmount,
      dueDate: dueDateObj.toISOString(),
      bankAccount: bankAccount.trim().replace(/\s/g, '').toUpperCase(),
      referenceNumber: referenceNumber.trim(),
      referenceMessage: referenceMessage.trim(),
    });

    reset();
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={[modalStyles.container, { backgroundColor: colors.background }]} edges={['top']}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={[modalStyles.header, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={() => { reset(); onClose(); }} style={modalStyles.cancelBtn}>
              <Text style={[modalStyles.cancelText, { color: colors.textSecondary }]}>Peruuta</Text>
            </TouchableOpacity>
            <Text style={[modalStyles.title, { color: colors.textPrimary }]}>Lisää lasku</Text>
            <TouchableOpacity onPress={handleSubmit} style={modalStyles.saveBtn}>
              <Text style={[modalStyles.saveText, { color: colors.primary }]}>Tallenna</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={modalStyles.scroll}
            keyboardShouldPersistTaps="handled"
          >
            <View style={modalStyles.amountRow}>
              <Text style={[modalStyles.currencySymbol, { color: colors.textPrimary }]}>€</Text>
              <TextInput
                style={[modalStyles.amountInput, { color: colors.textPrimary }]}
                value={amount}
                onChangeText={setAmount}
                placeholder="0,00"
                placeholderTextColor={colors.textMuted}
                keyboardType="decimal-pad"
                autoFocus
              />
            </View>

            <View style={modalStyles.fieldGroup}>
              <Text style={[modalStyles.fieldLabel, { color: colors.textSecondary }]}>Laskun nimi</Text>
              <TextInput
                style={inputStyle}
                value={name}
                onChangeText={setName}
                placeholder="Esim. Sähkölasku"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="sentences"
              />
            </View>

            <View style={modalStyles.fieldGroup}>
              <Text style={[modalStyles.fieldLabel, { color: colors.textSecondary }]}>Eräpäivä</Text>
              <TouchableOpacity
                style={[
                  modalStyles.input,
                  modalStyles.dateBtn,
                  { backgroundColor: colors.background, borderColor: dueDateObj ? colors.primary : colors.border },
                ]}
                onPress={() => setCalendarOpen(true)}
                activeOpacity={0.7}
              >
                <Text style={{ fontSize: 15, color: dueDateObj ? colors.textPrimary : colors.textMuted }}>
                  {dueDateObj
                    ? dueDateObj.toLocaleDateString('fi-FI', { day: 'numeric', month: 'long', year: 'numeric' })
                    : 'Valitse päivämäärä'}
                </Text>
                <Text style={{ fontSize: 16 }}>📅</Text>
              </TouchableOpacity>
            </View>

            {[
              { label: 'Pankkitilinumero (IBAN)', value: bankAccount, onChange: (t: string) => setBankAccount(t.toUpperCase()), placeholder: 'FI00 0000 0000 0000 00', keyboard: 'default' as const },
              { label: 'Viitenumero', value: referenceNumber, onChange: setReferenceNumber, placeholder: 'Esim. 1234 56789', keyboard: 'numeric' as const },
              { label: 'Viiteviesti (valinnainen)', value: referenceMessage, onChange: setReferenceMessage, placeholder: 'Vapaamuotoinen viesti', keyboard: 'default' as const },
            ].map(({ label, value, onChange, placeholder, keyboard }) => (
              <View key={label} style={modalStyles.fieldGroup}>
                <Text style={[modalStyles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
                <TextInput
                  style={inputStyle}
                  value={value}
                  onChangeText={onChange}
                  placeholder={placeholder}
                  placeholderTextColor={colors.textMuted}
                  keyboardType={keyboard}
                  autoCapitalize={label.includes('IBAN') ? 'characters' : 'sentences'}
                />
              </View>
            ))}

            <CalendarModal
              visible={calendarOpen}
              selected={dueDateObj}
              onConfirm={(date) => { setDueDateObj(date); setCalendarOpen(false); }}
              onDismiss={() => setCalendarOpen(false)}
              colors={colors}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const modalStyles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  title: { fontSize: 16, fontWeight: '700' },
  cancelBtn: { padding: 4 },
  cancelText: { fontSize: 15 },
  saveBtn: { padding: 4 },
  saveText: { fontSize: 15, fontWeight: '700' },
  scroll: { paddingBottom: 40, paddingTop: 8 },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  currencySymbol: { fontSize: 32, fontWeight: '700', marginRight: 6 },
  amountInput: { fontSize: 48, fontWeight: '700', minWidth: 100, textAlign: 'left' },
  fieldGroup: { marginHorizontal: 16, marginBottom: 16 },
  fieldLabel: { fontSize: 11, fontWeight: '700', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.8 },
  input: { borderRadius: 14, padding: 14, fontSize: 15, borderWidth: 1 },
  dateBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});

export default function BillsScreen() {
  const { bills, markBillPaid, markBillUnpaid, deleteBill } = useBills();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [showAdd, setShowAdd] = useState(false);

  const unpaid = bills.filter((b) => !b.isPaid);
  const paid = bills.filter((b) => b.isPaid);
  const totalUnpaid = unpaid.reduce((sum, b) => sum + b.amount, 0);

  const handlePress = (bill: Bill) => {
    if (bill.isPaid) {
      Alert.alert(bill.name, 'Mitä haluat tehdä?', [
        { text: 'Merkitse maksamattomaksi', onPress: () => markBillUnpaid(bill.id) },
        { text: 'Poista', style: 'destructive', onPress: () => confirmDelete(bill) },
        { text: 'Peruuta', style: 'cancel' },
      ]);
    } else {
      Alert.alert(
        bill.name,
        `${formatCurrency(bill.amount)}\nErääntyy: ${formatDate(bill.dueDate)}`,
        [
          { text: 'Merkitse maksetuksi ✓', onPress: () => markBillPaid(bill.id) },
          { text: 'Poista', style: 'destructive', onPress: () => confirmDelete(bill) },
          { text: 'Peruuta', style: 'cancel' },
        ]
      );
    }
  };

  const confirmDelete = (bill: Bill) => {
    Alert.alert('Poista lasku', `Haluatko varmasti poistaa laskun "${bill.name}"?`, [
      { text: 'Poista', style: 'destructive', onPress: () => deleteBill(bill.id) },
      { text: 'Peruuta', style: 'cancel' },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.hero}>
          <View style={styles.circle1} />
          <View style={styles.circle2} />
          <Text style={styles.heroLabel}>MAKSAMATTA</Text>
          <Text style={styles.heroAmount}>{formatCurrency(totalUnpaid)}</Text>
          <Text style={styles.heroSub}>
            {unpaid.length === 0 ? 'Kaikki laskut maksettu' : `${unpaid.length} laskua odottaa maksua`}
          </Text>
        </View>

        <View style={styles.section}>
          {bills.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🧾</Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Ei laskuja</Text>
              <Text style={[styles.emptySub, { color: colors.textMuted }]}>
                Lisää ensimmäinen lasku + -painikkeella.
              </Text>
            </View>
          ) : null}

          {unpaid.length > 0 && (
            <>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Maksamattomat</Text>
              {unpaid.map((bill, i) => (
                <BillItem key={bill.id} bill={bill} colors={colors} index={i} onPressAction={handlePress} />
              ))}
            </>
          )}

          {paid.length > 0 && (
            <>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary, marginTop: unpaid.length > 0 ? 18 : 0 }]}>
                Maksetut
              </Text>
              {paid.map((bill, i) => (
                <BillItem key={bill.id} bill={bill} colors={colors} index={i} onPressAction={handlePress} />
              ))}
            </>
          )}
        </View>

        {bills.length > 0 && (
          <Text style={[styles.hint, { color: colors.textMuted }]}>
            Napauta laskua merkitäksesi maksetuksi tai poistataksesi sen.
          </Text>
        )}
      </ScrollView>

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary, shadowColor: colors.primary }]}
        onPress={() => setShowAdd(true)}
        activeOpacity={0.85}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>

      <AddBillModal visible={showAdd} onClose={() => setShowAdd(false)} colors={colors} />
    </SafeAreaView>
  );
}

const makeStyles = (colors: ColorScheme) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scroll: { paddingBottom: 100 },
    hero: {
      backgroundColor: colors.primary,
      paddingHorizontal: 24,
      paddingTop: 28,
      paddingBottom: 40,
      alignItems: 'center',
      overflow: 'hidden',
    },
    circle1: {
      position: 'absolute', width: 200, height: 200, borderRadius: 100,
      backgroundColor: 'rgba(255,255,255,0.07)', top: -80, right: -50,
    },
    circle2: {
      position: 'absolute', width: 150, height: 150, borderRadius: 75,
      backgroundColor: 'rgba(255,255,255,0.05)', bottom: -60, left: -30,
    },
    heroLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 11, fontWeight: '700', letterSpacing: 1.2, marginBottom: 8 },
    heroAmount: { color: '#FFFFFF', fontSize: 40, fontWeight: '700', letterSpacing: -1.2 },
    heroSub: { color: 'rgba(255,255,255,0.6)', fontSize: 13, marginTop: 6 },
    section: { paddingHorizontal: 16, marginTop: 20 },
    sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12, letterSpacing: -0.3 },
    empty: { alignItems: 'center', paddingVertical: 48 },
    emptyIcon: { fontSize: 44, marginBottom: 12 },
    emptyText: { fontSize: 16, fontWeight: '600' },
    emptySub: { fontSize: 13, marginTop: 6, textAlign: 'center' },
    hint: { fontSize: 12, textAlign: 'center', marginTop: 4, paddingHorizontal: 24 },
    fab: {
      position: 'absolute',
      right: 20,
      bottom: 20,
      width: 56,
      height: 56,
      borderRadius: 17,
      justifyContent: 'center',
      alignItems: 'center',
      shadowOpacity: 0.45,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
      elevation: 8,
    },
    fabIcon: { fontSize: 28, color: '#FFFFFF', fontWeight: '300', lineHeight: 30 },
  });
