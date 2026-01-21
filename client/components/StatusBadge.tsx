import React from "react";
import { StyleSheet, View } from "react-native";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { PaymentType, SalaryStatus } from "@/types/client";

interface StatusBadgeProps {
  type: PaymentType | "salary_pending" | "salary_paid";
  size?: "small" | "medium";
}

export function StatusBadge({ type, size = "medium" }: StatusBadgeProps) {
  const { theme } = useTheme();

  const getConfig = () => {
    switch (type) {
      case "due":
        return {
          label: "Due",
          color: theme.statusDue,
          icon: "alert-circle" as const,
        };
      case "paid":
        return {
          label: "Paid",
          color: theme.statusPaid,
          icon: "check-circle" as const,
        };
      case "prepaid":
        return {
          label: "Prepaid",
          color: theme.statusPrepaid,
          icon: "credit-card" as const,
        };
      case "salary_pending":
        return {
          label: "Salary Pending",
          color: theme.statusSalary,
          icon: "clock" as const,
        };
      case "salary_paid":
        return {
          label: "Salary Paid",
          color: theme.statusPaid,
          icon: "check" as const,
        };
      default:
        return {
          label: "Unknown",
          color: theme.textSecondary,
          icon: "help-circle" as const,
        };
    }
  };

  const config = getConfig();
  const isSmall = size === "small";

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: config.color + "20" },
        isSmall && styles.badgeSmall,
      ]}
    >
      <Feather
        name={config.icon}
        size={isSmall ? 10 : 12}
        color={config.color}
      />
      <ThemedText
        style={[
          styles.label,
          { color: config.color },
          isSmall && styles.labelSmall,
        ]}
      >
        {config.label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    gap: Spacing.xs,
  },
  badgeSmall: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
  },
  labelSmall: {
    fontSize: 10,
  },
});
