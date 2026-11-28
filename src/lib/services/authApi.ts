import { apiSlice } from './apiSlice';
import type {
  GoogleAuthRequest,
  LoginRequest,
  LoginResponse,
  RefreshRequest,
  SignupRequest,
} from '@/lib/auth/types';

export const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: credentials,
      }),
      invalidatesTags: ['Auth'],
    }),
    signup: builder.mutation<LoginResponse, SignupRequest>({
      query: (body) => ({
        url: '/auth/signup',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body,
      }),
    }),
    googleLogin: builder.mutation<LoginResponse, GoogleAuthRequest>({
      query: (body) => ({
        url: '/auth/google/login',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: {
          idToken: body.idToken,
          deviceType: body.deviceType ?? 'web',
          deviceName: body.deviceName ?? 'Veyron Desktop',
        },
      }),
      invalidatesTags: ['Auth'],
    }),
    googleSignup: builder.mutation<LoginResponse, GoogleAuthRequest>({
      query: (body) => ({
        url: '/auth/google/signup',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: {
          idToken: body.idToken,
          deviceType: body.deviceType ?? 'web',
          deviceName: body.deviceName ?? 'Veyron Desktop',
        },
      }),
      invalidatesTags: ['Auth'],
    }),
    refresh: builder.mutation<LoginResponse, RefreshRequest>({
      query: (body) => ({
        url: '/auth/refresh',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body,
      }),
    }),
  }),
});

export const {
  useLoginMutation,
  useSignupMutation,
  useGoogleLoginMutation,
  useGoogleSignupMutation,
  useRefreshMutation,
} = authApi;
