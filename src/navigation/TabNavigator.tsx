import React, { useRef, useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import DashboardScreen from '../screens/DashboardScreen';
import TransactionsScreen from '../screens/TransactionsScreen';
import AddTransactionScreen from '../screens/AddTransactionScreen';
import AddBillScreen from '../screens/AddBillScreen';
import BillsScreen from '../screens/BillsScreen';
import StatisticsScreen from '../screens/StatisticsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { useTheme } from '../context/ThemeContext';
import { useBills } from '../context/BillsContext';

const Tab = createBottomTabNavigator();

function TabIcon({
  focused,
  icon,
  label,
  colors,
}: {
  focused: boolean;
  icon: string;
  label: string;
  colors: any;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: focused ? 1.12 : 1,
      useNativeDriver: true,
      tension: 120,
      friction: 8,
    }).start();
  }, [focused]);

  return (
    <Animated.View style={[tabStyles.item, { transform: [{ scale }] }]}>
      <Text style={[tabStyles.icon, { color: focused ? colors.primary : colors.textMuted }]}>
        {icon}
      </Text>
      <Text
        style={[
          tabStyles.label,
          {
            color: focused ? colors.primary : colors.textMuted,
            fontWeight: focused ? '700' : '500',
          },
        ]}
      >
        {label}
      </Text>
    </Animated.View>
  );
}

function AddButton({ focused }: { focused: boolean }) {
  const { colors } = useTheme();
  const scale = useRef(new Animated.Value(1)).current;

  const onPressIn = () =>
    Animated.spring(scale, { toValue: 0.92, useNativeDriver: true, speed: 60, bounciness: 0 }).start();

  const onPressOut = () =>
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 25, bounciness: 8 }).start();

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <View
        style={[
          addStyles.btn,
          {
            backgroundColor: focused ? '#5854d6' : colors.primary,
            shadowColor: colors.primary,
          },
        ]}
      >
        <Text style={addStyles.icon}>+</Text>
      </View>
    </Animated.View>
  );
}

const tabStyles = StyleSheet.create({
  item: { alignItems: 'center', justifyContent: 'center', gap: 2 },
  icon: { fontSize: 20 },
  label: { fontSize: 10 },
});

const addStyles = StyleSheet.create({
  btn: {
    width: 54,
    height: 54,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOpacity: 0.45,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
    marginBottom: 6,
  },
  icon: { fontSize: 30, color: '#FFFFFF', fontWeight: '300', lineHeight: 32 },
});

function BillsBadge({ colors }: { colors: any }) {
  const { bills } = useBills();
  const overdueCount = bills.filter((b) => {
    if (b.isPaid) return false;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const due = new Date(b.dueDate);
    due.setHours(0, 0, 0, 0);
    return due < now;
  }).length;

  const urgentCount = bills.filter((b) => {
    if (b.isPaid) return false;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const due = new Date(b.dueDate);
    due.setHours(0, 0, 0, 0);
    const diff = Math.round((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff >= 0 && diff <= 3;
  }).length;

  const count = overdueCount + urgentCount;

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <TabIcon focused={false} icon="▤" label="Laskut" colors={colors} />
      {count > 0 && (
        <View style={[badgeStyles.badge, { backgroundColor: overdueCount > 0 ? colors.expense : '#F59E0B' }]}>
          <Text style={badgeStyles.badgeText}>{count}</Text>
        </View>
      )}
    </View>
  );
}

function BillsBadgeFocused({ focused, colors }: { focused: boolean; colors: any }) {
  const { bills } = useBills();
  const overdueCount = bills.filter((b) => {
    if (b.isPaid) return false;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const due = new Date(b.dueDate);
    due.setHours(0, 0, 0, 0);
    return due < now;
  }).length;

  const urgentCount = bills.filter((b) => {
    if (b.isPaid) return false;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const due = new Date(b.dueDate);
    due.setHours(0, 0, 0, 0);
    const diff = Math.round((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff >= 0 && diff <= 3;
  }).length;

  const count = overdueCount + urgentCount;

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <TabIcon focused={focused} icon="▤" label="Laskut" colors={colors} />
      {count > 0 && (
        <View style={[badgeStyles.badge, { backgroundColor: overdueCount > 0 ? colors.expense : '#F59E0B' }]}>
          <Text style={badgeStyles.badgeText}>{count}</Text>
        </View>
      )}
    </View>
  );
}

const badgeStyles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: -2,
    right: -6,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  badgeText: { fontSize: 9, fontWeight: '800', color: '#FFF' },
});

export default function TabNavigator() {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.tabBarBorder,
          borderTopWidth: 1,
          height: 72,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarShowLabel: false,
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} icon="◈" label="Yhteenveto" colors={colors} />
          ),
        }}
      />
      <Tab.Screen
        name="Statistics"
        component={StatisticsScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} icon="≈" label="Tilastot" colors={colors} />
          ),
        }}
      />
      <Tab.Screen
        name="Add"
        component={AddTransactionScreen}
        options={{
          tabBarIcon: ({ focused }) => <AddButton focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Transactions"
        component={TransactionsScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} icon="≡" label="Tapahtumat" colors={colors} />
          ),
        }}
      />
      <Tab.Screen
        name="Bills"
        component={BillsScreen}
        options={{
          tabBarIcon: ({ focused }) => <BillsBadgeFocused focused={focused} colors={colors} />,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} icon="⚙" label="Asetukset" colors={colors} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
