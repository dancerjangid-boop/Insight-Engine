import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
} from "react-native-reanimated";

import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

interface LoadingSkeletonProps {
  type: "card" | "stat" | "list";
  count?: number;
}

function SkeletonItem({ width, height }: { width: number | string; height: number }) {
  const { theme } = useTheme();
  const shimmer = useSharedValue(0);

  useEffect(() => {
    shimmer.value = withRepeat(withTiming(1, { duration: 1200 }), -1, false);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(shimmer.value, [0, 0.5, 1], [0.3, 0.6, 0.3]),
  }));

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          backgroundColor: theme.backgroundSecondary,
          borderRadius: BorderRadius.xs,
        },
        animatedStyle,
      ]}
    />
  );
}

export function LoadingSkeleton({ type, count = 3 }: LoadingSkeletonProps) {
  const { theme } = useTheme();

  if (type === "stat") {
    return (
      <View style={styles.statsRow}>
        {[1, 2].map((i) => (
          <View
            key={i}
            style={[styles.statCard, { backgroundColor: theme.surface }]}
          >
            <SkeletonItem width={40} height={40} />
            <SkeletonItem width={80} height={14} />
            <SkeletonItem width={60} height={24} />
          </View>
        ))}
      </View>
    );
  }

  if (type === "card") {
    return (
      <View style={styles.cardsContainer}>
        {Array.from({ length: count }).map((_, i) => (
          <View
            key={i}
            style={[styles.card, { backgroundColor: theme.surface }]}
          >
            <View style={styles.cardHeader}>
              <SkeletonItem width={44} height={44} />
              <View style={styles.cardHeaderText}>
                <SkeletonItem width={120} height={16} />
                <SkeletonItem width={80} height={12} />
              </View>
            </View>
            <View style={styles.cardAmounts}>
              <SkeletonItem width={60} height={14} />
              <SkeletonItem width={60} height={14} />
              <SkeletonItem width={60} height={14} />
            </View>
          </View>
        ))}
      </View>
    );
  }

  return (
    <View style={styles.listContainer}>
      {Array.from({ length: count }).map((_, i) => (
        <View key={i} style={styles.listItem}>
          <SkeletonItem width={40} height={40} />
          <View style={styles.listItemText}>
            <SkeletonItem width="80%" height={16} />
            <SkeletonItem width="50%" height={12} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  statsRow: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  statCard: {
    flex: 1,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    gap: Spacing.md,
  },
  cardsContainer: {
    gap: Spacing.md,
  },
  card: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    gap: Spacing.md,
  },
  cardHeader: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  cardHeaderText: {
    gap: Spacing.sm,
    flex: 1,
  },
  cardAmounts: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: Spacing.sm,
  },
  listContainer: {
    gap: Spacing.md,
  },
  listItem: {
    flexDirection: "row",
    gap: Spacing.md,
    padding: Spacing.md,
  },
  listItemText: {
    flex: 1,
    gap: Spacing.sm,
  },
});
