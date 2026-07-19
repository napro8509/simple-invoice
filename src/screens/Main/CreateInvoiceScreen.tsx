import React from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
} from 'react-native';
import dayjs from 'dayjs';
import { Formik } from 'formik';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BaseButton, BaseDateField, BaseTextInput } from '@app/components';
import { colors } from '@app/constants';
import { getErrorMessage } from '@app/helpers/axios';
import { DATE_FORMAT } from '@app/helpers/format';
import { createInvoiceSchema } from '@app/helpers/validation';
import { useCreateInvoice } from '@app/hooks';
import type { CreateInvoiceForm } from '@app/types';
import type { MainStackParamList } from '@app/navigation/types';

type Props = NativeStackScreenProps<MainStackParamList, 'CreateInvoice'>;

const buildInitialValues = (): CreateInvoiceForm => ({
  invoiceNumber: `INV${Date.now()}`,
  invoiceReference: `REF${Date.now()}`,
  invoiceDate: dayjs().format(DATE_FORMAT),
  dueDate: dayjs().add(7, 'day').format(DATE_FORMAT),
  currency: 'GBP',
  description: __DEV__ ? 'Dev test invoice' : '',
  customerFirstName: __DEV__ ? 'Nguyen' : '',
  customerLastName: __DEV__ ? 'Dung' : '',
  customerEmail: __DEV__ ? 'nguyendung@101digital.io' : '',
  customerMobile: __DEV__ ? '+6597594971' : '',
  itemName: __DEV__ ? 'Website Development' : '',
  itemDescription: __DEV__ ? 'Build landing page' : '',
  quantity: '1',
  rate: __DEV__ ? '150' : '',
});

const CreateInvoiceScreen: React.FC<Props> = ({ navigation }) => {
  const { mutateAsync: createInvoice, isPending } = useCreateInvoice();

  const handleSubmit = async (values: CreateInvoiceForm) => {
    try {
      await createInvoice(values);
      Alert.alert('Success', `Invoice ${values.invoiceNumber} has been created successfully.`, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert('Could not create invoice', getErrorMessage(error));
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Formik
        initialValues={buildInitialValues()}
        validationSchema={createInvoiceSchema}
        onSubmit={handleSubmit}
      >
        {({
          values,
          errors,
          touched,
          handleChange,
          handleBlur,
          handleSubmit: submit,
          setFieldValue,
          setFieldTouched,
        }) => {
          const field = (name: keyof CreateInvoiceForm) => ({
            value: values[name],
            onChangeText: handleChange(name),
            onBlur: handleBlur(name),
            error: errors[name],
            touched: touched[name],
          });

          return (
            <ScrollView
              style={styles.container}
              contentContainerStyle={styles.content}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={styles.section}>Invoice</Text>
              <BaseTextInput label="Invoice number" {...field('invoiceNumber')} />
              <BaseTextInput label="Reference" {...field('invoiceReference')} />
              <BaseDateField
                label="Invoice date"
                value={values.invoiceDate}
                onChange={date => {
                  setFieldValue('invoiceDate', date);
                  setFieldTouched('invoiceDate', true, false);
                }}
                error={errors.invoiceDate}
                touched={touched.invoiceDate}
              />
              <BaseDateField
                label="Due date"
                value={values.dueDate}
                onChange={date => {
                  setFieldValue('dueDate', date);
                  setFieldTouched('dueDate', true, false);
                }}
                error={errors.dueDate}
                touched={touched.dueDate}
              />
              <BaseTextInput label="Currency" placeholder="GBP" {...field('currency')} />
              <BaseTextInput
                label="Description"
                placeholder="What is this invoice for?"
                {...field('description')}
              />

              <Text style={styles.section}>Customer</Text>
              <BaseTextInput
                label="First name"
                autoCapitalize="words"
                {...field('customerFirstName')}
              />
              <BaseTextInput
                label="Last name"
                autoCapitalize="words"
                {...field('customerLastName')}
              />
              <BaseTextInput
                label="Email"
                placeholder="customer@example.com"
                keyboardType="email-address"
                {...field('customerEmail')}
              />
              <BaseTextInput
                label="Mobile number"
                placeholder="+6597594971"
                keyboardType="phone-pad"
                {...field('customerMobile')}
              />

              <Text style={styles.section}>Line item</Text>
              <BaseTextInput label="Item name" autoCapitalize="sentences" {...field('itemName')} />
              <BaseTextInput
                label="Item description"
                autoCapitalize="sentences"
                {...field('itemDescription')}
              />
              <BaseTextInput
                label="Quantity"
                keyboardType="number-pad"
                {...field('quantity')}
              />
              <BaseTextInput
                label="Rate (unit price)"
                placeholder="1000"
                keyboardType="decimal-pad"
                {...field('rate')}
              />

              <BaseButton
                title="Create Invoice"
                onPress={() => submit()}
                loading={isPending}
                style={styles.submit}
              />
            </ScrollView>
          );
        }}
      </Formik>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 48,
  },
  section: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
    marginTop: 10,
  },
  submit: {
    marginTop: 16,
  },
});

export default CreateInvoiceScreen;
