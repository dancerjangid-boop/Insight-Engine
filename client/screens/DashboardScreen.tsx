import React, { useCallback, useState } from "react";
import { StyleSheet, View, FlatList, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { ThemedText } from "@/components/ThemedText";
import { StatCard } from "@/components/StatCard";
import { ClientCard } from "@/components/ClientCard";
import { EmptyState } from "@/components/EmptyState";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { useTheme } from "@/hooks/useTheme";
import { Spacing } from "@/constants/theme";
import { Client, DashboardStats } from "@/types/client";
import { getClients, calculateDashboardStats, formatCurrency, getDueClients } from "@/lib/storage";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [clients, setClients] = useState<Client[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalDue: 0,
    totalReceived: 0,
    dueClientsCount: 0,
    paidClientsCount: 0,
    prepaidClientsCount: 0,
    salaryPendingCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const data = await getClients();
      setClients(data);
      setStats(calculateDashboardStats(data));
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const dueClients = getDueClients(clients).slice(0, 5);

  const renderHeader = () => (
    <View>
      <View style={styles.statsGrid}>
        <View style={styles.statsRow}>
          <StatCard
            title="Total Due"
            value={formatCurrency(stats.totalDue)}
            icon="alert-circle"
            color={theme.statusDue}
          />
          <StatCard
            title="Total Received"
            value={formatCurrency(stats.totalReceived)}
            icon="check-circle"
            color={theme.statusPaid}
          />
        </View>
        <View style={styles.statsRow}>
          <StatCard
            title="Due Clients"
            value={stats.dueClientsCount.toString()}
            icon="users"
            color={theme.statusDue}
          />
          <StatCard
            title="Paid Clients"
            value={stats.paidClientsCount.toString()}
            icon="user-check"
            color={theme.statusPaid}
          />
        </View>
      </View>

      {dueClients.length > 0 ? (
        <ThemedText type="h4" style={styles.sectionTitle}>
          Recent Due Clients
        </ThemedText>
      ) : null}
    </View>
  );

  const renderEmpty = () => {
    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <LoadingSkeleton type="stat" />
          <LoadingSkeleton type="card" count={2} />
        </View>
      );
    }

    return (
      <View style={styles.emptyContainer}>
        <View style={styles.statsGrid}>
          <View style={styles.statsRow}>
            <StatCard
              title="Total Due"
              value={formatCurrency(0)}
              icon="alert-circle"
              color={theme.statusDue}
            />
            <StatCard
              title="Total Received"
              value={formatCurrency(0)}
              icon="check-circle"
              color={theme.statusPaid}
            />
          </View>
          <View style={styles.statsRow}>
            <StatCard
              title="Due Clients"
              value="0"
              icon="users"
              color={theme.statusDue}
            />
            <StatCard
              title="Paid Clients"
              value="0"
              icon="user-check"
              color={theme.statusPaid}
            />
          </View>
        </View>
        <EmptyState
          icon="clipboard"
          title="No Clients Yet"
          description="Start by adding your first client to track payments and send reminders."
          actionLabel="Add Client"
          onAction={() => navigation.navigate("AddClient")}
        />
      </View>
    );
  };

  if (loading) {
    return (
      <View
        style={[
          styles.container,
          {
            backgroundColor: theme.backgroundRoot,
            paddingTop: headerHeight + Spacing.xl,
            paddingHorizontal: Spacing.lg,
          },
        ]}
      >
        <LoadingSkeleton type="stat" />
        <LoadingSkeleton type="card" count={3} />
      </View>
    );
  }

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.lg,
        flexGrow: 1,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      data={dueClients}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <ClientCard
          client={item}
          onPress={() => navigation.navigate("EditClient", { clientId: item.id })}
        />
      )}
      ListHeaderComponent={clients.length > 0 ? renderHeader : null}
      ListEmptyComponent={renderEmpty}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          tintColor={theme.primary}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  statsGrid: {
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  statsRow: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  sectionTitle: {
    marginBottom: Spacing.lg,
  },
  loadingContainer: {
    flex: 1,
    padding: Spacing.lg,
  },
  emptyContainer: {
    flex: 1,
  },
});
