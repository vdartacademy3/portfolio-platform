import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => localStorage.getItem('accessToken') || '');
  const [refreshToken, setRefreshTokenState] = useState(
    () => localStorage.getItem('refreshToken') || ''
  );

  // On mount: silently try to refresh if we have a refresh token but no access token
  useEffect(() => {
    const access = localStorage.getItem('accessToken');
    const refresh = localStorage.getItem('refreshToken');
    if (!refresh || access) return; // nothing to do

    const API_BASE = import.meta.env.VITE_API_BASE_URL ||
      `${window.location.protocol}//${window.location.hostname}:8000`;

    fetch(`${API_BASE}/api/auth/token/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh }),
    })
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (data?.access) {
          localStorage.setItem('accessToken', data.access);
          setTokenState(data.access);
          if (data.refresh) {
            localStorage.setItem('refreshToken', data.refresh);
            setRefreshTokenState(data.refresh);
          }
        }
      })
      .catch(() => {
        // Backend unreachable — stay logged out silently
      });
  }, []);

  function setToken(t) {
    setTokenState(t);
    if (t) localStorage.setItem('accessToken', t);
    else localStorage.removeItem('accessToken');
  }

  function setRefreshToken(t) {
    setRefreshTokenState(t);
    if (t) localStorage.setItem('refreshToken', t);
    else localStorage.removeItem('refreshToken');
  }

  function logout() {
    setToken('');
    setRefreshToken('');
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        setToken,
        refreshToken,
        setRefreshToken,
        logout,
        isAuthed: Boolean(token),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
