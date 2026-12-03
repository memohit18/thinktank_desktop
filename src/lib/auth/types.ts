export type RefreshRequest = {
  refreshToken: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type SignupRequest = {
  name: string;
  email: string;
  password: string;
};

export type GoogleAuthRequest = {
  idToken: string;
  deviceType?: 'web' | 'mobile';
  deviceName?: string;
};

export type LoginResponse = {
  access?: string;
  refresh?: string;
  access_token?: string;
  refresh_token?: string;
  accessToken?: string;
  refreshToken?: string;
  message?: string;
  success?: boolean;
  data?: LoginResponse | null;
};

function unwrapAuthPayload(response: LoginResponse): LoginResponse {
  if (
    response &&
    typeof response === 'object' &&
    response.data &&
    typeof response.data === 'object'
  ) {
    return response.data;
  }
  return response;
}

function pickAccess(payload: LoginResponse) {
  return payload.access ?? payload.access_token ?? payload.accessToken;
}

function pickRefresh(payload: LoginResponse) {
  return payload.refresh ?? payload.refresh_token ?? payload.refreshToken;
}

export function extractAuthTokens(response: LoginResponse) {
  const payload = unwrapAuthPayload(response);
  const access = pickAccess(payload);
  const refresh = pickRefresh(payload);

  if (!access || !refresh) {
    throw new Error('Invalid login response. Tokens were not returned.');
  }

  return { access, refresh };
}

export function extractRefreshTokens(
  response: LoginResponse,
  fallbackRefreshToken?: string,
) {
  const payload = unwrapAuthPayload(response);
  const access = pickAccess(payload);
  const refresh = pickRefresh(payload) ?? fallbackRefreshToken;

  if (!access || !refresh) {
    throw new Error('Invalid refresh response. Tokens were not returned.');
  }

  return { access, refresh };
}
