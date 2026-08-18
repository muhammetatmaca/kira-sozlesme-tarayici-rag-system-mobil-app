// Source: frontend.yaml → components.FilterChipGroup

import React from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { colors } from "../tokens/colors";
import { radius } from "../tokens/radius";
import { spacing } from "../tokens/spacing";
import { typography } from "../tokens/typography";

export interface FilterChipItem {
  id: string;
  label: string;
  count?: number;
}

export interface FilterChipGroupProps {
  items: FilterChipItem[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export const FilterChipGroup: React.FC<FilterChipGroupProps> = ({
  items,
  selectedId,
  onSelect,
}) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollContainer}
      style={styles.scrollView}
    >
      {items.map((item) => {
        const isSelected = item.id === selectedId;
        return (
          <Pressable
            key={item.id}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isSelected }}
            onPress={() => onSelect(item.id)}
            style={[
              styles.chip,
              isSelected ? styles.chipActive : styles.chipInactive,
            ]}
          >
            <Text
              style={[
                styles.chipLabel,
                {
                  color: isSelected
                    ? colors.text.inverse.light
                    : colors.text.secondary.light,
                },
              ]}
            >
              {item.label}
            </Text>
            {item.count !== undefined && (
              <View
                style={[
                  styles.countBadge,
                  {
                    backgroundColor: isSelected
                      ? "rgba(255,255,255,0.25)"
                      : "rgba(0,0,0,0.06)",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.countText,
                    {
                      color: isSelected
                        ? colors.text.inverse.light
                        : colors.text.secondary.light,
                    },
                  ]}
                >
                  {item.count}
                </Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flexGrow: 0,
  },
  scrollContainer: {
    paddingVertical: spacing.scale.xxs,
    paddingHorizontal: spacing.scale.md,
    flexDirection: "row",
    gap: spacing.scale.xs,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: radius.full,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
  },
  chipInactive: {
    backgroundColor: colors.surface.l1_card.light,
    borderColor: "rgba(0,0,0,0.06)",
  },
  chipActive: {
    backgroundColor: colors.brand.primary.light,
    borderColor: colors.brand.primary.light,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  chipLabel: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_s.sizePx,
    fontWeight: "500",
  },
  countBadge: {
    marginLeft: 6,
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: radius.full,
  },
  countText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: 10,
    fontWeight: "600",
  },
});
