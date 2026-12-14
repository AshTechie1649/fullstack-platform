import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { Mutex } from 'async-mutex';
import { setCredentials, clearCredentials } from '../features/auth/authSlice';

const mutex = new Mutex();

const baseQuery = fetchBaseQuery({
  baseUrl: '/api',
  credentials: 'include',
  prepareHeaders: (headers, { getState }) => {
    const token = getState().auth.accessToken;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

const baseQueryWithReauth = async (args, api, extraOptions) => {
  // Wait if another request is currently refreshing the access token
  await mutex.waitForUnlock();

  let result = await baseQuery(args, api, extraOptions);

  const requestUrl = typeof args === 'string' ? args : args?.url;
  const isAuthEndpoint =
    requestUrl === '/auth/refresh' ||
    requestUrl === '/auth/login' ||
    requestUrl === '/auth/register';

  if (result.error && result.error.status === 401 && !isAuthEndpoint) {
    if (!mutex.isLocked()) {
      const release = await mutex.acquire();
      try {
        const refreshResult = await baseQuery(
          { url: '/auth/refresh', method: 'POST' },
          api,
          extraOptions
        );

        if (refreshResult.data) {
          api.dispatch(
            setCredentials({
              user: refreshResult.data.data?.user || api.getState().auth.user,
              accessToken: refreshResult.data.accessToken,
            })
          );
          // Retry the original failed request with the fresh access token
          result = await baseQuery(args, api, extraOptions);
        } else {
          api.dispatch(clearCredentials());
        }
      } finally {
        release();
      }
    } else {
      // Wait for the active refresh lock to release, then retry with new token
      await mutex.waitForUnlock();
      result = await baseQuery(args, api, extraOptions);
    }
  }

  return result;
};

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Product', 'User', 'Order'],
  endpoints: () => ({}),
});
