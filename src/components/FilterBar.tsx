import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { colors } from '@app/constants';

export const STATUS_FILTERS = ['All', 'Paid', 'Due', 'Overdue'];

interface Props {
  activeStatus: string;
  onStatusChange: (status: string) => void;
  ordering: 'ASCENDING' | 'DESCENDING';
  onToggleOrdering: () => void;
}

export const FilterBar: React.FC<Props> = ({
  activeStatus,
  onStatusChange,
  ordering,
  onToggleOrdering,
}) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    style={styles.scroll}
    contentContainerStyle={styles.container}
  >
    {STATUS_FILTERS.map(status => {
      const isActive = activeStatus === status;
      return (
        <TouchableOpacity
          key={status}
          style={[styles.chip, isActive && styles.chipActive]}
          onPress={() => onStatusChange(status)}
          testID={`filter-${status}`}
        >
          <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
            {status}
          </Text>
        </TouchableOpacity>
      );
    })}
    <TouchableOpacity
      style={[styles.chip, styles.sortChip]}
      onPress={onToggleOrdering}
      testID="sort-toggle"
    >
      <Text style={styles.chipText}>
        Date {ordering === 'DESCENDING' ? '↓ Newest' : '↑ Oldest'}
      </Text>
    </TouchableOpacity>
  </ScrollView>
);

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 0,
    flexShrink: 0,
    height: 40,
    marginBottom: 10,
  },
  container: {
    paddingHorizontal: 16,
    gap: 8,
    alignItems: 'center',
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  sortChip: {
    borderStyle: 'dashed',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: colors.surface,
  },
});
