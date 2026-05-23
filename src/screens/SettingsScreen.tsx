import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { useBudget } from '../context/BudgetContext';
import { ColorScheme } from '../constants/colors';

export default function SettingsScreen() {
  const { theme, toggleTheme, colors } = useTheme();
  const { clearAllData, transactions } = useBudget();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const handleClearData = () => {
    Alert.alert(
      'Tyhjennä kaikki tapahtumat',
      `Haluatko varmasti poistaa kaikki ${transactions.length} tapahtumaa? Tätä ei voi peruuttaa.`,
      [
        { text: 'Peruuta', style: 'cancel' },
        { text: 'Tyhjennä', style: 'destructive', onPress: clearAllData },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Asetukset</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Ulkoasu</Text>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Tumma tila</Text>
          <Switch
            value={theme === 'dark'}
            onValueChange={toggleTheme}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Tiedot</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Tapahtumia yhteensä</Text>
          <Text style={styles.infoValue}>{transactions.length}</Text>
        </View>
        <TouchableOpacity
          style={[styles.row, styles.dangerRow]}
          onPress={handleClearData}
          activeOpacity={0.7}
        >
          <Text style={styles.dangerLabel}>Tyhjennä kaikki tapahtumat</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Sovellus</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Versio</Text>
          <Text style={styles.infoValue}>1.0.0</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (colors: ColorScheme) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 20 },
    title: { fontSize: 24, fontWeight: '700', color: colors.textPrimary },
    section: { marginBottom: 24, paddingHorizontal: 16 },
    sectionLabel: {
      fontSize: 11,
      fontWeight: '700',
      color: colors.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: 1,
      marginBottom: 8,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 8,
    },
    rowLabel: { flex: 1, fontSize: 15, fontWeight: '500', color: colors.textPrimary },
    infoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 8,
    },
    infoLabel: { flex: 1, fontSize: 15, color: colors.textPrimary },
    infoValue: { fontSize: 15, fontWeight: '600', color: colors.textSecondary },
    dangerRow: { borderColor: '#EF4444' },
    dangerLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: '#EF4444', textAlign: 'center' },
  });
