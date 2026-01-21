import React, { useCallback, useState } from "react";
import { StyleSheet, View, Pressable, Alert, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { Client } from "@/types/client";
import { getClients, getReminderMessage, getDueClients } from "@/lib/storage";
import { sendWhatsApp, checkSMSAvailability } from "@/lib/reminders";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

export default function RemindersScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [clients, setClients] = useState<Client[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [clientsData, messageData] = await Promise.all([
        getClients(),
        getReminderMessage(),
      ]);
      setClients(clientsData);
      setMessage(messageData);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const dueClients = getDueClients(clients);

  const handleRemindAll = async () => {
    if (dueClients.length === 0) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate("ReminderConfirm", {
      clientIds: dueClients.map((c) => c.id),
    });
  };

  const handleSelectClients = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("SelectClients");
  };

  const handleEditMessage = () => {
    navigation.navigate("EditMessage");
  };

  if (loading) {
    return (
      <ThemedView style={[styles.container, { paddingTop: headerHeight + Spacing.xl }]}>
        <View style={styles.loadingPlaceholder} />
      </ThemedView>
    );
  }

  return (
    <ThemedView
      style={[
        styles.container,
        {
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: tabBarHeight + Spacing.xl,
        },
      ]}
    >
      <View style={styles.content}>
        <Pressable
          onPress={handleEditMessage}
          style={[styles.messageCard, { backgroundColor: theme.surface }]}
        >
          <View style={styles.messageHeader}>
            <ThemedText type="body" style={{ fontWeight: "600" }}>
              Reminder Message
            </ThemedText>
            <Feather name="edit-2" size={16} color={theme.primary} />
          </View>
          <ThemedText
            type="small"
            style={[styles.messageText, { color: theme.textSecondary }]}
            numberOfLines={3}
          >
            {message}
          </ThemedText>
        </Pressable>

        <View style={[styles.statsCard, { backgroundColor: theme.primary + "15" }]}>
          <Feather name="alert-circle" size={24} color={theme.primary} />
          <ThemedText type="body" style={{ fontWeight: "600" }}>
            {dueClients.length} {dueClients.length === 1 ? "client has" : "clients have"} pending dues
          </ThemedText>
        </View>

        {dueClients.length === 0 ? (
          <View style={styles.emptyContainer}>
            <EmptyState
              icon="check-circle"
              title="All Caught Up!"
              description="No clients with pending dues. Great job keeping up with payments!"
            />
          </View>
        ) : (
          <View style={styles.buttonsContainer}>
            <Pressable
              onPress={handleRemindAll}
              disabled={sending}
              style={[
                styles.primaryButton,
                { backgroundColor: theme.primary },
              ]}
            >
              <Feather name="send" size={20} color="#FFFFFF" />
              <ThemedText style={styles.primaryButtonText}>
                Remind All Due Clients
              </ThemedText>
            </Pressable>

            <Pressable
              onPress={handleSelectClients}
              style={[
                styles.secondaryButton,
                { backgroundColor: theme.backgroundDefault },
              ]}
            >
              <Feather name="users" size={20} color={theme.text} />
              <ThemedText style={styles.secondaryButtonText}>
                Select Clients to Remind
              </ThemedText>
            </Pressable>
          </View>
        )}

        <View style={styles.infoSection}>
          <ThemedText
            type="small"
            style={[styles.infoText, { color: theme.textSecondary }]}
          >
            Reminders will be sent via WhatsApp. Make sure you have WhatsApp installed on your device.
          </ThemedText>
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  messageCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
  },
  messageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  messageText: {
    lineHeight: 20,
  },
  statsCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
  },
  buttonsContainer: {
    gap: Spacing.md,
  },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    gap: Spacing.md,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  secondaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    gap: Spacing.md,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  infoSection: {
    marginTop: "auto",
    paddingTop: Spacing.xl,
  },
  infoText: {
    textAlign: "center",
  },
  loadingPlaceholder: {
    flex: 1,
  },
});
