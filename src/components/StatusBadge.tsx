import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '@app/constants';

const STATUS_COLORS: Record<string, { bg: string; fg: string }> = {
  Paid: { bg: '#DCFCE7', fg: colors.success },
  Overdue: { bg: '#FEE2E2', fg: colors.error },
  Due: { bg: '#FEF3C7', fg: colors.warning },
  Pending: { bg: '#E2E8F0', fg: colors.textSecondary },
};

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const palette = STATUS_COLORS[status] ?? STATUS_COLORS.Pending;
  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      <Text style={[styles.text, { color: palette.fg }]}>{status}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});
