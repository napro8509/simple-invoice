import React from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { colors } from '@app/constants';

interface Props extends TextInputProps {
  label: string;
  error?: string;
  touched?: boolean;
}

export const BaseTextInput: React.FC<Props> = ({ label, error, touched, ...inputProps }) => {
  const showError = Boolean(touched && error);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, showError && styles.inputError]}
        placeholderTextColor={colors.disabled}
        autoCapitalize="none"
        testID={`input-${label}`}
        {...inputProps}
      />
      {showError ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 6,
  },
  input: {
    height: 46,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 15,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  inputError: {
    borderColor: colors.error,
  },
  error: {
    marginTop: 4,
    fontSize: 12,
    color: colors.error,
  },
});
