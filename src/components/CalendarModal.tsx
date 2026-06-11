import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ColorScheme } from '../constants/colors';

const MONTHS = [
  'Tammikuu', 'Helmikuu', 'Maaliskuu', 'Huhtikuu',
  'Toukokuu', 'Kesäkuu', 'Heinäkuu', 'Elokuu',
  'Syyskuu', 'Lokakuu', 'Marraskuu', 'Joulukuu',
];

const DAYS = ['Ma', 'Ti', 'Ke', 'To', 'Pe', 'La', 'Su'];

function buildRows(year: number, month: number): (number | null)[][] {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const offset = (firstDay + 6) % 7; // Monday = 0
  const cells: (number | null)[] = Array(offset).fill(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  const rows: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  return rows;
}

interface Props {
  visible: boolean;
  selected: Date | null;
  onConfirm: (date: Date) => void;
  onDismiss: () => void;
  colors: ColorScheme;
}

export default function CalendarModal({ visible, selected, onConfirm, onDismiss, colors }: Props) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [picked, setPicked] = useState<number | null>(null);

  useEffect(() => {
    if (visible) {
      const d = selected ?? today;
      setViewYear(d.getFullYear());
      setViewMonth(d.getMonth());
      setPicked(selected ? selected.getDate() : null);
    }
  }, [visible]);

  const rows = buildRows(viewYear, viewMonth);

  const goPrev = () => {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11); }
    else setViewMonth(m => m - 1);
    setPicked(null);
  };

  const goNext = () => {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0); }
    else setViewMonth(m => m + 1);
    setPicked(null);
  };

  const confirm = () => {
    if (picked == null) return;
    onConfirm(new Date(viewYear, viewMonth, picked, 12, 0, 0));
  };

  const isToday = (d: number) =>
    d === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDismiss}>
      <View style={styles.backdrop}>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <View style={styles.nav}>
            <TouchableOpacity onPress={goPrev} style={styles.navBtn} activeOpacity={0.7}>
              <Text style={[styles.navArrow, { color: colors.primary }]}>‹</Text>
            </TouchableOpacity>
            <Text style={[styles.navTitle, { color: colors.textPrimary }]}>
              {MONTHS[viewMonth]} {viewYear}
            </Text>
            <TouchableOpacity onPress={goNext} style={styles.navBtn} activeOpacity={0.7}>
              <Text style={[styles.navArrow, { color: colors.primary }]}>›</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.dayRow}>
            {DAYS.map(d => (
              <Text key={d} style={[styles.dayLabel, { color: colors.textMuted }]}>{d}</Text>
            ))}
          </View>

          {rows.map((row, ri) => (
            <View key={ri} style={styles.gridRow}>
              {row.map((day, ci) => {
                if (day == null) return <View key={ci} style={styles.cell} />;
                const sel = day === picked;
                const tod = isToday(day);
                return (
                  <TouchableOpacity
                    key={ci}
                    style={[styles.cell, sel && [styles.cellSelected, { backgroundColor: colors.primary }]]}
                    onPress={() => setPicked(day)}
                    activeOpacity={0.7}
                  >
                    <Text style={[
                      styles.cellText,
                      { color: sel ? '#FFF' : tod ? colors.primary : colors.textPrimary },
                      tod && !sel && styles.cellTodayText,
                    ]}>
                      {day}
                    </Text>
                    {tod && !sel && <View style={[styles.todayDot, { backgroundColor: colors.primary }]} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}

          <View style={[styles.actions, { borderTopColor: colors.border }]}>
            <TouchableOpacity onPress={onDismiss} style={styles.actionBtn} activeOpacity={0.7}>
              <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Peruuta</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={confirm}
              style={[
                styles.actionBtn,
                styles.confirmBtn,
                { backgroundColor: picked != null ? colors.primary : colors.border },
              ]}
              activeOpacity={0.7}
              disabled={picked == null}
            >
              <Text style={styles.confirmText}>Valitse</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  card: {
    width: '100%',
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  navBtn: { padding: 8 },
  navArrow: { fontSize: 28, fontWeight: '300', lineHeight: 32 },
  navTitle: { fontSize: 16, fontWeight: '700', letterSpacing: -0.3 },
  dayRow: { flexDirection: 'row', marginBottom: 4 },
  dayLabel: { flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '600', paddingVertical: 6 },
  gridRow: { flexDirection: 'row', marginBottom: 2 },
  cell: { flex: 1, height: 42, alignItems: 'center', justifyContent: 'center' },
  cellSelected: { borderRadius: 12 },
  cellText: { fontSize: 14, fontWeight: '500' },
  cellTodayText: { fontWeight: '700' },
  todayDot: { width: 4, height: 4, borderRadius: 2, position: 'absolute', bottom: 3 },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  actionBtn: { flex: 1, paddingVertical: 13, borderRadius: 14, alignItems: 'center' },
  cancelText: { fontSize: 14, fontWeight: '600' },
  confirmBtn: {},
  confirmText: { fontSize: 14, fontWeight: '700', color: '#FFF' },
});
