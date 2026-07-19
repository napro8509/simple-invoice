import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '@app/constants';
import {
  formatCurrency,
  formatDate,
  getCustomerName,
  getInvoiceStatus,
  getInvoiceTotal,
} from '@app/helpers/format';
import type { Invoice } from '@app/types';
import { StatusBadge } from './StatusBadge';

interface Props {
  invoice: Invoice;
  onPress?: (invoice: Invoice) => void;
}

export const InvoiceCard: React.FC<Props> = ({ invoice, onPress }) => (
  <TouchableOpacity
    style={styles.card}
    onPress={() => onPress?.(invoice)}
    disabled={!onPress}
    testID={`invoice-${invoice.invoiceNumber}`}
  >
    <View style={styles.row}>
      <Text style={styles.number} numberOfLines={1}>
        {invoice.invoiceNumber}
      </Text>
      <StatusBadge status={getInvoiceStatus(invoice)} />
    </View>
    <Text style={styles.customer} numberOfLines={1}>
      {getCustomerName(invoice)}
    </Text>
    {invoice.description ? (
      <Text style={styles.description} numberOfLines={1}>
        {invoice.description}
      </Text>
    ) : null}
    <View style={styles.row}>
      <Text style={styles.date}>Due {formatDate(invoice.dueDate)}</Text>
      <Text style={styles.amount}>
        {formatCurrency(getInvoiceTotal(invoice), invoice.currency)}
      </Text>
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  number: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    flex: 1,
    marginRight: 8,
  },
  customer: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 2,
  },
  description: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  date: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  amount: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primary,
  },
});
