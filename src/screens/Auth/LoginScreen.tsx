import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Formik } from 'formik';
import { BaseButton, BaseTextInput } from '@app/components';
import { colors } from '@app/constants';
import { getErrorMessage } from '@app/helpers/axios';
import { loginSchema } from '@app/helpers/validation';
import { useAuth } from '@app/store/AuthContext';

const LoginScreen: React.FC = () => {
  const { login } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (values: { username: string; password: string }) => {
    setIsSubmitting(true);
    try {
      await login(values.username.trim(), values.password);
    } catch (error) {
      Alert.alert('Login failed', getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.logo}>SimpleInvoice</Text>

          <Formik
            initialValues={{ username: '', password: '' }}
            validationSchema={loginSchema}
            onSubmit={handleLogin}
          >
            {({ values, errors, touched, handleChange, handleBlur, handleSubmit }) => (
              <>
                <BaseTextInput
                  label="Username"
                  placeholder="Enter your username"
                  value={values.username}
                  onChangeText={handleChange('username')}
                  onBlur={handleBlur('username')}
                  error={errors.username}
                  touched={touched.username}
                  keyboardType="visible-password"
                  autoCorrect={false}
                  autoFocus
                />
                <BaseTextInput
                  label="Password"
                  placeholder="Enter your password"
                  value={values.password}
                  onChangeText={handleChange('password')}
                  onBlur={handleBlur('password')}
                  error={errors.password}
                  touched={touched.password}
                  secureTextEntry
                />
                <BaseButton
                  title="Sign In"
                  onPress={() => handleSubmit()}
                  loading={isSubmitting}
                  style={styles.submit}
                />
              </>
            )}
          </Formik>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  logo: {
    fontSize: 30,
    fontWeight: '800',
    color: colors.primary,
    textAlign: 'center',
    marginBottom: 32,
  },
  submit: {
    marginTop: 8,
  },
});

export default LoginScreen;
