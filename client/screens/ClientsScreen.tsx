import React, { useCallback, useState, useMemo } from "react";
import { StyleSheet, View, FlatList, RefreshControl, TextInput } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";

import { ClientCard } from "@/components/ClientCard";
import { FilterChips } from "@/components/FilterChips";
import { EmptyState } from "@/components/EmptyState";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { Client, ClientFilter } from "@/types/client";
import { getClients } from "@/lib/storage";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

export default function ClientsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<ClientFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const loadData = useCallback(async () => {
    try {
      const data = await getClients();
      setClients(data);
    } catch (error) {
      console.error("Error loading clients:", error);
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

  const counts = useMemo(() => {
    return {
      all: clients.length,
      due: clients.filter((c) => c.paymentType === "due").length,
      paid: clients.filter((c) => c.paymentType === "paid").length,
      prepaid: clients.filter((c) => c.paymentType === "prepaid").length,
      salary_pending: clients.filter((c) => c.isSalary && c.salaryStatus === "pending").length,
      salary_paid: clients.filter((c) => c.isSalary && c.salaryStatus === "paid").length,
    };
  }, [clients]);

  const filteredClients = useMemo(() => {
    let result = clients;

    if (filter !== "all") {
      switch (filter) {
        case "due":
          result = clients.filter((c) => c.paymentType === "due");
          break;
        case "paid":
          result = clients.filter((c) => c.paymentType === "paid");
          break;
        case "prepaid":
          result = clients.filter((c) => c.paymentType === "prepaid");
          break;
        case "salary_pending":
          result = clients.filter((c) => c.isSalary && c.salaryStatus === "pending");
          break;
        case "salary_paid":
          result = clients.filter((c) => c.isSalary && c.salaryStatus === "paid");
          break;
      }
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.phone.includes(query)
      );
    }

    return result.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [clients, filter, searchQuery]);

  const renderHeader = () => (
    <View>
      <View style={[styles.searchContainer, { backgroundColor: theme.backgroundDefault }]}>
        <Feather name="search" size={18} color={theme.textSecondary} />
        <TextInput
          style={[styles.searchInput, { color: theme.text }]}
          placeholder="Search clients..."
          placeholderTextColor={theme.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 ? (
          <Feather
            name="x"
            size={18}
            color={theme.textSecondary}
            onPress={() => setSearchQuery("")}
          />
        ) : null}
      </View>
      <FilterChips selected={filter} onChange={setFilter} counts={counts} />
    </View>
  );

  const renderEmpty = () => {
    if (loading) {
      return <LoadingSkeleton type="card" count={4} />;
    }

    if (searchQuery.trim() || filter !== "all") {
      return (
        <EmptyState
          icon="search"
          title="No Results"
          description="No clients match your search or filter criteria."
        />
      );
    }

    return (
      <EmptyState
        icon="user-plus"
        title="No Clients Yet"
        description="Add your first client to start tracking payments and sending reminders."
        actionLabel="Add Client"
        onAction={() => navigation.navigate("AddClient")}
      />
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.backgroundRoot }}>
      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: headerHeight + Spacing.md,
          paddingBottom: tabBarHeight + Spacing.xl,
          flexGrow: 1,
        }}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        data={loading ? [] : filteredClients}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.cardContainer}>
            <ClientCard
              client={item}
              onPress={() => navigation.navigate("EditClient", { clientId: item.id })}
            />
          </View>
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.primary}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
    height: 44,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  cardContainer: {
    paddingHorizontal: Spacing.lg,
  },
});
