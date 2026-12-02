import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';

const AuthContext = createContext(null);

const TOKEN_KEY = 'kitloop_token';
const CAMPUS_KEY = 'kitloop_campus_filter';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));
  const [selectedCampus, setSelectedCampusState] = useState(
    () => localStorage.getItem(CAMPUS_KEY) || 'all'
  );

  const setSelectedCampus = useCallback((campusId) => {
    setSelectedCampusState(campusId);
    localStorage.setItem(CAMPUS_KEY, campusId);
  }, []);

  const persistSession = useCallback((nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser);
    if (nextToken) {
      localStorage.setItem(TOKEN_KEY, nextToken);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const data = await apiRequest('/api/auth/me', { token });
      setUser(data.user);
    } catch {
      persistSession('', null);
    } finally {
      setLoading(false);
    }
  }, [token, persistSession]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email, password) => {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    persistSession(data.token, data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: payload,
    });
    persistSession(data.token, data.user);
    return data.user;
  };

  const demoLogin = async (account) => {
    const data = await apiRequest('/api/auth/demo-login', {
      method: 'POST',
      body: { account },
    });
    persistSession(data.token, data.user);
    return data.user;
  };

  const logout = () => {
    persistSession('', null);
  };

  const toggleSaveListing = async (listingId) => {
    if (!token) {
      throw new Error('Sign in to save listings for later.');
    }
    const data = await apiRequest(`/api/listings/${listingId}/save`, {
      method: 'POST',
      token,
    });
    setUser((prev) => (prev ? { ...prev, savedListingIds: data.savedListingIds } : prev));
    return data.saved;
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        selectedCampus,
        setSelectedCampus,
        login,
        register,
        demoLogin,
        logout,
        refreshUser,
        setUser,
        toggleSaveListing,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
