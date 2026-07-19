import React, { useCallback, useLayoutEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors } from '@app/constants';
import { EmptyState, FilterBar, InvoiceCard } from '@app/components';
import { getErrorMessage } from '@app/helpers/axios';
import { useDebounce, useInvoices } from '@app/hooks';
import { useAuth } from '@app/store/AuthContext';
import type { Invoice } from '@app/types';
import type { MainStackParamList } from '@app/navigation/types';

type Props = NativeStackScreenProps<MainStackParamList, 'InvoiceList'>;

const LogoutButton: React.FC<{ onPress: () => void }> = ({ onPress }) => (
  <TouchableOpacity onPress={onPress} testID="logout-button">
    <Text style={styles.logout}>Logout</Text>
  </TouchableOpacity>
);

const InvoiceListScreen: React.FC<Props> = ({ navigation }) => {
  const { logout } = useAuth();
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState('All');
  const [ordering, setOrdering] = useState<'ASCENDING' | 'DESCENDING'>('DESCENDING');

  const debouncedKeyword = useDebounce(keyword.trim());

  const filters = useMemo(
    () => ({
      keyword: debouncedKeyword || undefined,
      status: status === 'All' ? undefined : status,
      ordering,
      sortBy: 'CREATED_DATE',
    }),
    [debouncedKeyword, status, ordering],
  );

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInvoices(filters);

  const invoices: Invoice[] = useMemo(
    () => data?.pages.flatMap(page => page.data) ?? [],
    [data],
  );

  const renderHeaderRight = useCallback(() => <LogoutButton onPress={logout} />, [logout]);

  useLayoutEffect(() => {
    navigation.setOptions({ headerRight: renderHeaderRight });
  }, [navigation, renderHeaderRight]);

  const listFooter = isFetchingNextPage ? (
    <ActivityIndicator style={styles.footerLoader} color={colors.primary} />
  ) : null;

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.search}
        placeholder="Search by invoice number…"
        placeholderTextColor={colors.disabled}
        value={keyword}
        onChangeText={setKeyword}
        autoCapitalize="none"
        autoCorrect={false}
        clearButtonMode="while-editing"
        testID="search-input"
      />
      <FilterBar
        activeStatus={status}
        onStatusChange={setStatus}
        ordering={ordering}
        onToggleOrdering={() =>
          setOrdering(prev => (prev === 'DESCENDING' ? 'ASCENDING' : 'DESCENDING'))
        }
      />

      {isLoading ? (
        <ActivityIndicator style={styles.loader} size="large" color={colors.primary} />
      ) : isError ? (
        <EmptyState title="Could not load invoices" subtitle={getErrorMessage(error)} />
      ) : (
        <FlatList
          data={invoices}
          keyExtractor={(item, index) => item.invoiceId ?? `${item.invoiceNumber}-${index}`}
          renderItem={({ item }) => (
            <InvoiceCard
              invoice={item}
              onPress={invoice => navigation.navigate('InvoiceDetail', { invoice })}
            />
          )}
          contentContainerStyle={invoices.length === 0 && styles.emptyContainer}
          ListEmptyComponent={
            <EmptyState
              title="No invoices found"
              subtitle="Create your first invoice or adjust the filters."
            />
          }
          ListFooterComponent={listFooter}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching && !isFetchingNextPage}
              onRefresh={refetch}
              tintColor={colors.primary}
            />
          }
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) {
              fetchNextPage();
            }
          }}
          onEndReachedThreshold={0.4}
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('CreateInvoice')}
        testID="create-invoice-fab"
      >
        <Text style={styles.fabText}>＋ New Invoice</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  search: {
    height: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    margin: 16,
    marginBottom: 10,
    fontSize: 15,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  loader: {
    marginTop: 48,
  },
  footerLoader: {
    marginVertical: 16,
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  logout: {
    color: colors.error,
    fontSize: 15,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 28,
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingHorizontal: 20,
    paddingVertical: 14,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
  fabText: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: '700',
  },
});

export default InvoiceListScreen;
