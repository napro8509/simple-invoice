import Config from 'react-native-config';

export const AppConfig = {
  authBaseUrl: Config.AUTH_BASE_URL ?? '',
  apiBaseUrl: Config.API_BASE_URL ?? '',
  clientId: Config.CLIENT_ID ?? '',
  clientSecret: Config.CLIENT_SECRET ?? '',
};
