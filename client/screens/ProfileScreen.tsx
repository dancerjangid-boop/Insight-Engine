import React, { useState, useCallback } from "react";
import { StyleSheet, View, Pressable, Alert, Share } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { getClients, calculateDashboardStats, formatCurrency } from "@/lib/storage";
import { DashboardStats, Client } from "@/types/client";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

interface MenuItemProps {
  icon: keyof typeof Feather.glyphMap;
  title: string;
  subtitle?: string;
  onPress: () => void;
  danger?: boolean;
}

function MenuItem({ icon, title, subtitle, onPress, danger }: MenuItemProps) {
  const { theme } = useTheme();

  return (
    <Pressable
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      style={({ pressed }) => [
        styles.menuItem,
        { backgroundColor: pressed ? theme.backgroundDefault : theme.surface },
      ]}
    >
      <View style={[styles.menuIconContainer, { backgroundColor: (danger ? theme.error : theme.primary) + "15" }]}>
        <Feather name={icon} size={18} color={danger ? theme.error : theme.primary} />
      </View>
      <View style={styles.menuContent}>
        <ThemedText style={[styles.menuTitle, danger && { color: theme.error }]}>
          {title}
        </ThemedText>
        {subtitle ? (
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
      <Feather name="chevron-right" size={20} color={theme.textSecondary} />
    </Pressable>
  );
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [clientCount, setClientCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [])
  );

  const loadStats = async () => {
    try {
      const clients = await getClients();
      setStats(calculateDashboardStats(clients));
      setClientCount(clients.length);
    } catch (error) {
      console.error("Error loading stats:", error);
    }
  };

  const handleEditMessage = () => {
    navigation.navigate("EditMessage");
  };

  const handleExportData = async () => {
    try {
      const clients = await getClients();
      const data = clients.map((c) => ({
        Name: c.name,
        Phone: c.phone,
        WhatsApp: c.whatsapp,
        Total: c.totalAmount,
        Paid: c.paidAmount,
        Remaining: c.totalAmount - c.paidAmount,
        Status: c.paymentType,
        IsSalary: c.isSalary ? "Yes" : "No",
      }));

      const csvContent = [
        Object.keys(data[0] || {}).join(","),
        ...data.map((row) => Object.values(row).join(",")),
      ].join("\n");

      await Share.share({
        message: csvContent,
        title: "DueTrack Export",
      });
    } catch (error) {
      Alert.alert("Error", "Failed to export data");
    }
  };

  const handleClearData = () => {
    Alert.alert(
      "Clear All Data",
      "Are you sure you want to delete all clients and data? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete All",
          style: "destructive",
          onPress: async () => {
            try {
              await AsyncStorage.clear();
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              loadStats();
              Alert.alert("Success", "All data has been cleared");
            } catch (error) {
              Alert.alert("Error", "Failed to clear data");
            }
          },
        },
      ]
    );
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
    >
      <View style={[styles.profileCard, { backgroundColor: theme.surface }]}>
        <View style={[styles.avatarContainer, { backgroundColor: theme.primary }]}>
          <Feather name="user" size={32} color="#FFFFFF" />
        </View>
        <ThemedText type="h4" style={styles.businessName}>
          Business Owner
        </ThemedText>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          {clientCount} clients
        </ThemedText>
      </View>

      {stats ? (
        <View style={[styles.statsOverview, { backgroundColor: theme.surface }]}>
          <View style={styles.statItem}>
            <ThemedText type="h4" style={{ color: theme.statusDue }}>
              {formatCurrency(stats.totalDue)}
            </ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Total Due
            </ThemedText>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.divider }]} />
          <View style={styles.statItem}>
            <ThemedText type="h4" style={{ color: theme.statusPaid }}>
              {formatCurrency(stats.totalReceived)}
            </ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Total Received
            </ThemedText>
          </View>
        </View>
      ) : null}

      <ThemedText
        type="small"
        style={[styles.sectionTitle, { color: theme.textSecondary }]}
      >
        SETTINGS
      </ThemedText>

      <View style={[styles.menuSection, { backgroundColor: theme.surface }]}>
        <MenuItem
          icon="message-square"
          title="Edit Reminder Message"
          subtitle="Customize your reminder text"
          onPress={handleEditMessage}
        />
        <MenuItem
          icon="download"
          title="Export Data"
          subtitle="Share client data as CSV"
          onPress={handleExportData}
        />
      </View>

      <ThemedText
        type="small"
        style={[styles.sectionTitle, { color: theme.textSecondary }]}
      >
        DANGER ZONE
      </ThemedText>

      <View style={[styles.menuSection, { backgroundColor: theme.surface }]}>
        <MenuItem
          icon="trash-2"
          title="Clear All Data"
          subtitle="Delete all clients and settings"
          onPress={handleClearData}
          danger
        />
      </View>

      <ThemedText
        type="small"
        style={[styles.versionText, { color: theme.textSecondary }]}
      >
        DueTrack v1.0.0
      </ThemedText>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    alignItems: "center",
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.xl,
  },
  avatarContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
  },
  businessName: {
    marginBottom: Spacing.xs,
  },
  statsOverview: {
    flexDirection: "row",
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statDivider: {
    width: 1,
    height: "100%",
    marginHorizontal: Spacing.md,
  },
  sectionTitle: {
    marginBottom: Spacing.sm,
    marginLeft: Spacing.xs,
    fontWeight: "600",
  },
  menuSection: {
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    marginBottom: Spacing.xl,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
  },
  menuIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontWeight: "500",
    marginBottom: 2,
  },
  versionText: {
    textAlign: "center",
    marginTop: Spacing.lg,
  },
});
