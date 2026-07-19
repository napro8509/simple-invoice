import * as Keychain from 'react-native-keychain';
import type { AuthSession } from '@app/types';

const SERVICE = 'com.simpleinvoice.session';

export const saveSession = async (session: AuthSession): Promise<void> => {
  await Keychain.setGenericPassword('session', JSON.stringify(session), {
    service: SERVICE,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
};

export const loadSession = async (): Promise<AuthSession | null> => {
  try {
    const credentials = await Keychain.getGenericPassword({ service: SERVICE });
    if (!credentials) {
      return null;
    }
    return JSON.parse(credentials.password) as AuthSession;
  } catch {
    return null;
  }
};

export const clearSession = async (): Promise<void> => {
  await Keychain.resetGenericPassword({ service: SERVICE });
};
