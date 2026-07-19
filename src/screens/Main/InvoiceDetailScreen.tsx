import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StatusBadge } from '@app/components';
import { colors } from '@app/constants';
import {
  formatCurrency,
  formatDate,
  getCustomerName,
  getInvoiceStatus,
  getInvoiceTotal,
} from '@app/helpers/format';
import type { MainStackParamList } from '@app/navigation/types';

type Props = NativeStackScreenProps<MainStackParamList, 'InvoiceDetail'>;

const Row: React.FC<{ label: string; value?: string }> = ({ label, value }) => (
  <View style={styles.row}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value}>{value || '—'}</Text>
  </View>
);

const InvoiceDetailScreen: React.FC<Props> = ({ route }) => {
  const { invoice } = route.params;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.number}>{invoice.invoiceNumber}</Text>
        <StatusBadge status={getInvoiceStatus(invoice)} />
      </View>
      <Text style={styles.total}>
        {formatCurrency(getInvoiceTotal(invoice), invoice.currency)}
      </Text>

      <View style={styles.card}>
        <Row label="Customer" value={getCustomerName(invoice)} />
        <Row label="Email" value={invoice.customer?.contact?.email} />
        <Row label="Mobile" value={invoice.customer?.contact?.mobileNumber} />
        <Row label="Invoice date" value={formatDate(invoice.invoiceDate)} />
        <Row label="Due date" value={formatDate(invoice.dueDate)} />
        <Row label="Reference" value={invoice.invoiceReference} />
        <Row label="Description" value={invoice.description} />
      </View>

      {invoice.items?.length ? (
        <>
          <Text style={styles.section}>Items</Text>
          {invoice.items.map((item, index) => (
            <View key={`${item.itemReference ?? index}`} style={styles.card}>
              <Row label="Item" value={item.itemName} />
              <Row label="Description" value={item.description} />
              <Row label="Quantity" value={String(item.quantity)} />
              <Row label="Rate" value={formatCurrency(item.rate, invoice.currency)} />
            </View>
          ))}
        </>
      ) : null}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  number: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
  },
  total: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.primary,
    marginVertical: 12,
  },
  section: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 10,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    gap: 16,
  },
  label: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  value: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '600',
    flexShrink: 1,
    textAlign: 'right',
  },
});

export default InvoiceDetailScreen;
