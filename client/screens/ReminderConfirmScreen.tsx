import React, { useState, useEffect } from "react";
import { StyleSheet, View, FlatList, Pressable, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { Client } from "@/types/client";
import { getClients, getReminderMessage, formatCurrency } from "@/lib/storage";
import { sendWhatsApp } from "@/lib/reminders";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

export default function ReminderConfirmScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, "ReminderConfirm">>();
  const { clientIds } = route.params;

  const [clients, setClients] = useState<Client[]>([]);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    loadData();
  }, [clientIds]);

  const loadData = async () => {
    try {
      const [allClients, msg] = await Promise.all([
        getClients(),
        getReminderMessage(),
      ]);
      const selectedClients = allClients.filter((c) => clientIds.includes(c.id));
      setClients(selectedClients);
      setMessage(msg);
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  const handleSendReminders = async () => {
    if (clients.length === 0) return;

    setSending(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      for (let i = 0; i < clients.length; i++) {
        setCurrentIndex(i);
        const client = clients[i];
        const phone = client.whatsapp || client.phone;
        await sendWhatsApp(phone, message);
        
        if (i < clients.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, 500));
        }
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        "Reminders Sent",
        `Successfully opened WhatsApp for ${clients.length} client${clients.length > 1 ? "s" : ""}.`,
        [
          {
            text: "Done",
            onPress: () => navigation.popToTop(),
          },
        ]
      );
    } catch (error) {
      Alert.alert("Error", "Failed to send some reminders");
    } finally {
      setSending(false);
    }
  };

  const totalDue = clients.reduce((sum, c) => sum + (c.totalAmount - c.paidAmount), 0);

  const displayedClients = clients.slice(0, 5);
  const remainingCount = clients.length - 5;

  return (
    <ThemedView
      style={[
        styles.container,
        { paddingBottom: insets.bottom + Spacing.xl },
      ]}
    >
      <View style={styles.content}>
        <View style={[styles.iconContainer, { backgroundColor: theme.primary + "15" }]}>
          <Feather name="send" size={32} color={theme.primary} />
        </View>

        <ThemedText type="h3" style={styles.title}>
          Send Reminders?
        </ThemedText>

        <ThemedText
          type="body"
          style={[styles.description, { color: theme.textSecondary }]}
        >
          You are about to send reminders to {clients.length} client
          {clients.length > 1 ? "s" : ""} with a total due of{" "}
          <ThemedText style={{ color: theme.statusDue, fontWeight: "600" }}>
            {formatCurrency(totalDue)}
          </ThemedText>
        </ThemedText>

        <View style={[styles.clientsList, { backgroundColor: theme.surface }]}>
          {displayedClients.map((client, index) => (
            <View
              key={client.id}
              style={[
                styles.clientItem,
                index < displayedClients.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: theme.divider,
                },
              ]}
            >
              <View style={[styles.avatar, { backgroundColor: theme.primary + "20" }]}>
                <ThemedText style={{ color: theme.primary, fontWeight: "600" }}>
                  {client.name.charAt(0).toUpperCase()}
                </ThemedText>
              </View>
              <View style={styles.clientInfo}>
                <ThemedText style={{ fontWeight: "500" }}>{client.name}</ThemedText>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  {formatCurrency(client.totalAmount - client.paidAmount)} due
                </ThemedText>
              </View>
            </View>
          ))}
          {remainingCount > 0 ? (
            <ThemedText
              type="small"
              style={[styles.moreText, { color: theme.textSecondary }]}
            >
              +{remainingCount} more client{remainingCount > 1 ? "s" : ""}
            </ThemedText>
          ) : null}
        </View>

        <View style={[styles.warningCard, { backgroundColor: theme.secondary + "20" }]}>
          <Feather name="alert-triangle" size={18} color={theme.secondary} />
          <ThemedText type="small" style={{ flex: 1 }}>
            WhatsApp will be opened for each client. Please confirm sending in WhatsApp.
          </ThemedText>
        </View>
      </View>

      <View style={styles.buttonsContainer}>
        <Pressable
          onPress={handleSendReminders}
          disabled={sending}
          style={[
            styles.primaryButton,
            { backgroundColor: theme.primary, opacity: sending ? 0.6 : 1 },
          ]}
        >
          {sending ? (
            <ThemedText style={styles.primaryButtonText}>
              Sending ({currentIndex + 1}/{clients.length})...
            </ThemedText>
          ) : (
            <>
              <Feather name="send" size={18} color="#FFFFFF" />
              <ThemedText style={styles.primaryButtonText}>
                Send Reminders
              </ThemedText>
            </>
          )}
        </Pressable>

        <Pressable
          onPress={() => navigation.goBack()}
          disabled={sending}
          style={[styles.secondaryButton, { backgroundColor: theme.backgroundDefault }]}
        >
          <ThemedText style={styles.secondaryButtonText}>Cancel</ThemedText>
        </Pressable>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
  },
  content: {
    flex: 1,
    alignItems: "center",
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.xl,
  },
  title: {
    marginBottom: Spacing.sm,
    textAlign: "center",
  },
  description: {
    textAlign: "center",
    marginBottom: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  clientsList: {
    width: "100%",
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    marginBottom: Spacing.lg,
  },
  clientItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  clientInfo: {
    flex: 1,
  },
  moreText: {
    textAlign: "center",
    paddingVertical: Spacing.sm,
  },
  warningCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    width: "100%",
  },
  buttonsContainer: {
    gap: Spacing.md,
  },
  primaryButton: {
    height: 52,
    borderRadius: BorderRadius.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  secondaryButton: {
    height: 52,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: "500",
  },
});
