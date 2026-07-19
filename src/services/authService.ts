import { AppConfig } from '@app/configs';
import { api } from '@app/constants';
import { authClient, apiClient } from '@app/helpers/axios';
import type { TokenResponse, UserProfile } from '@app/types';

const login = async (username: string, password: string): Promise<TokenResponse> => {
  const body = new URLSearchParams({
    client_id: AppConfig.clientId,
    client_secret: AppConfig.clientSecret,
    grant_type: 'password',
    scope: 'openid',
    username,
    password,
  }).toString();

  const response = await authClient.post<TokenResponse>(api.TOKEN, body);
  return response.data;
};

const getUserProfile = async (accessToken: string): Promise<UserProfile> => {
  const response = await apiClient.get(api.USER_PROFILE, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return (response.data?.data ?? response.data) as UserProfile;
};

export default { login, getUserProfile };
