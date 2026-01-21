import React, { useCallback, useState, useMemo } from "react";
import { StyleSheet, View, FlatList, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { Client } from "@/types/client";
import { getClients, getDueClients, formatCurrency } from "@/lib/storage";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

export default function SelectClientsScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [clients, setClients] = useState<Client[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      const data = await getClients();
      const dueClients = getDueClients(data);
      setClients(dueClients);
    } catch (error) {
      console.error("Error loading clients:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSelection = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const selectAll = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (selected.size === clients.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(clients.map((c) => c.id)));
    }
  };

  const handleContinue = () => {
    if (selected.size === 0) return;
    navigation.navigate("ReminderConfirm", {
      clientIds: Array.from(selected),
    });
  };

  const renderItem = ({ item }: { item: Client }) => {
    const isSelected = selected.has(item.id);
    const remaining = item.totalAmount - item.paidAmount;

    return (
      <Pressable
        onPress={() => toggleSelection(item.id)}
        style={[
          styles.clientItem,
          {
            backgroundColor: theme.surface,
            borderColor: isSelected ? theme.primary : "transparent",
            borderWidth: 2,
          },
        ]}
      >
        <View
          style={[
            styles.checkbox,
            {
              backgroundColor: isSelected ? theme.primary : theme.backgroundDefault,
              borderColor: isSelected ? theme.primary : theme.divider,
            },
          ]}
        >
          {isSelected ? (
            <Feather name="check" size={14} color="#FFFFFF" />
          ) : null}
        </View>
        <View style={styles.clientInfo}>
          <ThemedText style={{ fontWeight: "500" }}>{item.name}</ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {item.phone}
          </ThemedText>
        </View>
        <View style={styles.amountContainer}>
          <ThemedText style={[styles.amount, { color: theme.statusDue }]}>
            {formatCurrency(remaining)}
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            due
          </ThemedText>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.backgroundRoot }}>
      <View style={styles.headerActions}>
        <Pressable onPress={selectAll} style={styles.selectAllButton}>
          <Feather
            name={selected.size === clients.length ? "check-square" : "square"}
            size={20}
            color={theme.primary}
          />
          <ThemedText style={{ color: theme.primary, fontWeight: "500" }}>
            {selected.size === clients.length ? "Deselect All" : "Select All"}
          </ThemedText>
        </Pressable>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          {selected.size} selected
        </ThemedText>
      </View>

      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: Spacing.lg,
          paddingBottom: insets.bottom + 80,
        }}
        data={clients}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Feather name="check-circle" size={48} color={theme.statusPaid} />
            <ThemedText type="h4" style={styles.emptyTitle}>
              No Due Clients
            </ThemedText>
            <ThemedText style={{ color: theme.textSecondary, textAlign: "center" }}>
              All your clients are up to date with payments!
            </ThemedText>
          </View>
        }
      />

      {clients.length > 0 ? (
        <View
          style={[
            styles.footer,
            {
              backgroundColor: theme.backgroundRoot,
              paddingBottom: insets.bottom + Spacing.lg,
            },
          ]}
        >
          <Pressable
            onPress={handleContinue}
            disabled={selected.size === 0}
            style={[
              styles.continueButton,
              {
                backgroundColor: theme.primary,
                opacity: selected.size === 0 ? 0.5 : 1,
              },
            ]}
          >
            <ThemedText style={styles.continueButtonText}>
              Continue ({selected.size})
            </ThemedText>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  headerActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  selectAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  clientItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.sm,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    marginRight: Spacing.md,
  },
  clientInfo: {
    flex: 1,
  },
  amountContainer: {
    alignItems: "flex-end",
  },
  amount: {
    fontWeight: "600",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing["4xl"],
    gap: Spacing.md,
  },
  emptyTitle: {
    marginTop: Spacing.md,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
  },
  continueButton: {
    height: 52,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  continueButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
