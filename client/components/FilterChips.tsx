import React from "react";
import { StyleSheet, View, ScrollView, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { ClientFilter } from "@/types/client";

interface FilterChipsProps {
  selected: ClientFilter;
  onChange: (filter: ClientFilter) => void;
  counts: {
    all: number;
    due: number;
    paid: number;
    prepaid: number;
    salary_pending: number;
    salary_paid: number;
  };
}

const filters: { key: ClientFilter; label: string; icon: keyof typeof Feather.glyphMap }[] = [
  { key: "all", label: "All", icon: "users" },
  { key: "due", label: "Due", icon: "alert-circle" },
  { key: "paid", label: "Paid", icon: "check-circle" },
  { key: "prepaid", label: "Prepaid", icon: "credit-card" },
  { key: "salary_pending", label: "Salary Pending", icon: "clock" },
  { key: "salary_paid", label: "Salary Paid", icon: "check" },
];

export function FilterChips({ selected, onChange, counts }: FilterChipsProps) {
  const { theme } = useTheme();

  const handlePress = (filter: ClientFilter) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onChange(filter);
  };

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {filters.map((filter) => {
        const isSelected = selected === filter.key;
        const count = counts[filter.key];

        return (
          <Pressable
            key={filter.key}
            onPress={() => handlePress(filter.key)}
            style={[
              styles.chip,
              {
                backgroundColor: isSelected
                  ? theme.primary
                  : theme.backgroundDefault,
              },
            ]}
          >
            <Feather
              name={filter.icon}
              size={14}
              color={isSelected ? "#FFFFFF" : theme.textSecondary}
            />
            <ThemedText
              style={[
                styles.label,
                { color: isSelected ? "#FFFFFF" : theme.text },
              ]}
            >
              {filter.label}
            </ThemedText>
            <View
              style={[
                styles.countBadge,
                {
                  backgroundColor: isSelected
                    ? "rgba(255,255,255,0.2)"
                    : theme.backgroundSecondary,
                },
              ]}
            >
              <ThemedText
                style={[
                  styles.count,
                  { color: isSelected ? "#FFFFFF" : theme.textSecondary },
                ]}
              >
                {count}
              </ThemedText>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    gap: Spacing.xs,
  },
  label: {
    fontSize: 13,
    fontWeight: "500",
  },
  countBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    marginLeft: 2,
  },
  count: {
    fontSize: 11,
    fontWeight: "600",
  },
});
