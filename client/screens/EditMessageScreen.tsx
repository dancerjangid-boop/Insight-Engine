import React, { useState, useEffect } from "react";
import { StyleSheet, View, TextInput, Pressable, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { getReminderMessage, saveReminderMessage } from "@/lib/storage";

const DEFAULT_MESSAGE =
  "Hello sir, your dues are remaining. Please pay for future welfare of our work and your responsibility. Thank you.";

export default function EditMessageScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const navigation = useNavigation();

  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadMessage();
  }, []);

  const loadMessage = async () => {
    const msg = await getReminderMessage();
    setMessage(msg);
  };

  const handleSave = async () => {
    if (!message.trim()) {
      Alert.alert("Error", "Message cannot be empty");
      return;
    }

    setSaving(true);
    try {
      await saveReminderMessage(message.trim());
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.goBack();
    } catch (error) {
      Alert.alert("Error", "Failed to save message");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    Alert.alert(
      "Reset Message",
      "Are you sure you want to reset to the default message?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          onPress: () => {
            setMessage(DEFAULT_MESSAGE);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          },
        },
      ]
    );
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
        flexGrow: 1,
      }}
    >
      <View style={styles.infoCard}>
        <Feather name="info" size={18} color={theme.primary} />
        <ThemedText type="small" style={{ color: theme.textSecondary, flex: 1 }}>
          This message will be sent to clients when you use the reminder feature.
        </ThemedText>
      </View>

      <View style={styles.section}>
        <ThemedText type="small" style={[styles.label, { color: theme.textSecondary }]}>
          Reminder Message
        </ThemedText>
        <TextInput
          style={[
            styles.textArea,
            { backgroundColor: theme.surface, color: theme.text },
          ]}
          placeholder="Enter your reminder message..."
          placeholderTextColor={theme.textSecondary}
          value={message}
          onChangeText={setMessage}
          multiline
          numberOfLines={6}
          textAlignVertical="top"
        />
        <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.xs }}>
          {message.length} characters
        </ThemedText>
      </View>

      <View style={styles.previewSection}>
        <ThemedText type="small" style={[styles.label, { color: theme.textSecondary }]}>
          Preview
        </ThemedText>
        <View style={[styles.previewCard, { backgroundColor: theme.primary + "10" }]}>
          <ThemedText type="body">{message || "Your message will appear here"}</ThemedText>
        </View>
      </View>

      <View style={styles.buttonsContainer}>
        <Pressable
          onPress={handleSave}
          disabled={saving}
          style={[
            styles.saveButton,
            { backgroundColor: theme.primary, opacity: saving ? 0.6 : 1 },
          ]}
        >
          <ThemedText style={styles.saveButtonText}>
            {saving ? "Saving..." : "Save Message"}
          </ThemedText>
        </Pressable>

        <Pressable
          onPress={handleReset}
          style={[styles.resetButton, { backgroundColor: theme.backgroundDefault }]}
        >
          <Feather name="refresh-cw" size={18} color={theme.text} />
          <ThemedText style={styles.resetButtonText}>Reset to Default</ThemedText>
        </Pressable>
      </View>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  infoCard: {
    flexDirection: "row",
    gap: Spacing.md,
    padding: Spacing.md,
    backgroundColor: "rgba(46, 125, 50, 0.1)",
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.xl,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  label: {
    marginBottom: Spacing.xs,
    fontWeight: "500",
  },
  textArea: {
    minHeight: 150,
    borderRadius: BorderRadius.sm,
    padding: Spacing.md,
    fontSize: 16,
    lineHeight: 24,
  },
  previewSection: {
    marginBottom: Spacing.xl,
  },
  previewCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderLeftWidth: 3,
    borderLeftColor: "#2E7D32",
  },
  buttonsContainer: {
    marginTop: "auto",
    gap: Spacing.md,
  },
  saveButton: {
    height: 52,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  resetButton: {
    height: 52,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: Spacing.sm,
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: "500",
  },
});
