const base = {
  primary: '#6C63FF',
  income: '#22C55E',
  expense: '#EF4444',
};

export const lightColors = {
  ...base,
  primaryLight: '#EEF2FF',
  incomeLight: '#DCFCE7',
  expenseLight: '#FEE2E2',
  background: '#F5F7FA',
  surface: '#FFFFFF',
  textPrimary: '#111827',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  border: '#E5E7EB',
  tabBar: '#FFFFFF',
  tabBarBorder: '#F3F4F6',
};

export const darkColors = {
  ...base,
  primaryLight: '#1e1b4b',
  incomeLight: '#14532d',
  expenseLight: '#7f1d1d',
  background: '#0F0F0F',
  surface: '#1C1C1E',
  textPrimary: '#FFFFFF',
  textSecondary: '#AEAEB2',
  textMuted: '#636366',
  border: '#38383A',
  tabBar: '#1C1C1E',
  tabBarBorder: '#2C2C2E',
};

export type ColorScheme = typeof lightColors;

// Backward compatibility
export const Colors = lightColors;
