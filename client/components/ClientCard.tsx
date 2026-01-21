import React from "react";
import { StyleSheet, View, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  WithSpringConfig,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { StatusBadge } from "@/components/StatusBadge";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { Client } from "@/types/client";
import { formatCurrency } from "@/lib/storage";

interface ClientCardProps {
  client: Client;
  onPress: () => void;
}

const springConfig: WithSpringConfig = {
  damping: 15,
  mass: 0.3,
  stiffness: 150,
  overshootClamping: true,
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function ClientCard({ client, onPress }: ClientCardProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, springConfig);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, springConfig);
  };

  const remainingAmount = client.totalAmount - client.paidAmount;

  const getBadgeType = () => {
    if (client.isSalary) {
      return client.salaryStatus === "paid" ? "salary_paid" : "salary_pending";
    }
    return client.paymentType;
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.card,
        { backgroundColor: theme.surface },
        animatedStyle,
      ]}
    >
      <View style={styles.header}>
        <View style={styles.nameRow}>
          <View style={[styles.avatar, { backgroundColor: theme.primary + "20" }]}>
            <ThemedText style={[styles.avatarText, { color: theme.primary }]}>
              {client.name.charAt(0).toUpperCase()}
            </ThemedText>
          </View>
          <View style={styles.nameContainer}>
            <ThemedText type="body" style={styles.name}>
              {client.name}
            </ThemedText>
            <View style={styles.phoneRow}>
              <Feather name="phone" size={12} color={theme.textSecondary} />
              <ThemedText
                type="small"
                style={[styles.phone, { color: theme.textSecondary }]}
              >
                {client.phone}
              </ThemedText>
            </View>
          </View>
        </View>
        <StatusBadge type={getBadgeType()} size="small" />
      </View>

      <View style={[styles.divider, { backgroundColor: theme.divider }]} />

      <View style={styles.amountRow}>
        <View style={styles.amountItem}>
          <ThemedText
            type="small"
            style={[styles.amountLabel, { color: theme.textSecondary }]}
          >
            Total
          </ThemedText>
          <ThemedText type="body" style={styles.amountValue}>
            {formatCurrency(client.totalAmount)}
          </ThemedText>
        </View>
        <View style={styles.amountItem}>
          <ThemedText
            type="small"
            style={[styles.amountLabel, { color: theme.textSecondary }]}
          >
            Paid
          </ThemedText>
          <ThemedText
            type="body"
            style={[styles.amountValue, { color: theme.statusPaid }]}
          >
            {formatCurrency(client.paidAmount)}
          </ThemedText>
        </View>
        <View style={styles.amountItem}>
          <ThemedText
            type="small"
            style={[styles.amountLabel, { color: theme.textSecondary }]}
          >
            Remaining
          </ThemedText>
          <ThemedText
            type="body"
            style={[
              styles.amountValue,
              { color: remainingAmount > 0 ? theme.statusDue : theme.statusPaid },
            ]}
          >
            {formatCurrency(remainingAmount)}
          </ThemedText>
        </View>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  avatarText: {
    fontSize: 18,
    fontWeight: "700",
  },
  nameContainer: {
    flex: 1,
  },
  name: {
    fontWeight: "600",
    marginBottom: 2,
  },
  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  phone: {
    fontSize: 12,
  },
  divider: {
    height: 1,
    marginVertical: Spacing.md,
  },
  amountRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  amountItem: {
    alignItems: "center",
  },
  amountLabel: {
    marginBottom: 2,
    fontSize: 12,
  },
  amountValue: {
    fontWeight: "600",
  },
});
