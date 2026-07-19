import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors } from '@app/constants';
import { useAuth } from '@app/store/AuthContext';
import LoginScreen from '@app/screens/Auth/LoginScreen';
import InvoiceListScreen from '@app/screens/Main/InvoiceListScreen';
import CreateInvoiceScreen from '@app/screens/Main/CreateInvoiceScreen';
import InvoiceDetailScreen from '@app/screens/Main/InvoiceDetailScreen';
import type { AuthStackParamList, MainStackParamList } from './types';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const MainStack = createNativeStackNavigator<MainStackParamList>();

export const RootNavigator: React.FC = () => {
  const { session, isBootstrapping } = useAuth();

  if (isBootstrapping) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {session ? (
        <MainStack.Navigator initialRouteName="InvoiceList">
          <MainStack.Screen
            name="InvoiceList"
            component={InvoiceListScreen}
            options={{ title: 'Invoices', headerShadowVisible: false }}
          />
          <MainStack.Screen
            name="CreateInvoice"
            component={CreateInvoiceScreen}
            options={{ title: 'New Invoice' }}
          />
          <MainStack.Screen
            name="InvoiceDetail"
            component={InvoiceDetailScreen}
            options={{ title: 'Invoice Detail' }}
          />
        </MainStack.Navigator>
      ) : (
        <AuthStack.Navigator screenOptions={{ headerShown: false }}>
          <AuthStack.Screen name="Login" component={LoginScreen} />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
