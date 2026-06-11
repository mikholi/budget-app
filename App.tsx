import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useMemo } from 'react';
import { UIManager, Platform } from 'react-native';
import { BudgetProvider } from './src/context/BudgetContext';
import { BillsProvider } from './src/context/BillsContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import TabNavigator from './src/navigation/TabNavigator';
import TransactionsScreen from './src/screens/TransactionsScreen';

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

const Stack = createNativeStackNavigator();

function AppContent() {
  const { theme, colors } = useTheme();

  const navTheme = useMemo(
    () => ({
      ...DefaultTheme,
      colors: { ...DefaultTheme.colors, background: colors.background },
    }),
    [colors]
  );

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Tabs" component={TabNavigator} />
        <Stack.Screen name="Transactions" component={TransactionsScreen} />
      </Stack.Navigator>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <BudgetProvider>
          <BillsProvider>
            <AppContent />
          </BillsProvider>
        </BudgetProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
