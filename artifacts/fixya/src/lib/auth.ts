import { setAuthTokenGetter } from '@workspace/api-client-react';

export function getToken() {
  return localStorage.getItem('fixya_token');
}

export function setToken(token: string | null) {
  if (token) {
    localStorage.setItem('fixya_token', token);
  } else {
    localStorage.removeItem('fixya_token');
  }
}

// Initialize the API client with our token getter
setAuthTokenGetter(getToken);
