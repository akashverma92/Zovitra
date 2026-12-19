'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  getCurrentUser,
  loginAccount,
  registerAccount,
  logoutAccount,
  getWishlistIds,
  toggleWishlistId,
} from '@/lib/dataService';
import { useToast } from '@/components/ui';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const refreshSession = useCallback(async () => {
    try {
      const current = await getCurrentUser();
      setUser(current);
      const ids = await getWishlistIds(current?.id || null);
      setWishlistIds(ids);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then(async (current) => {
        if (!active) return;
        setUser(current);
        const ids = await getWishlistIds(current?.id || null);
        if (active) setWishlistIds(ids);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const login = async (credentials) => {
    const loggedIn = await loginAccount(credentials);
    setUser(loggedIn);
    const ids = await getWishlistIds(loggedIn?.id || null);
    setWishlistIds(ids);
    toast(`Welcome back, ${loggedIn.username}!`);
    return loggedIn;
  };

  const register = async (payload) => {
    const created = await registerAccount(payload);
    toast('Account created! You can now sign in.');
    return created;
  };

  const logout = async () => {
    await logoutAccount();
    setUser(null);
    toast('Signed out successfully.', 'info');
  };

  const toggleWishlist = async (destinationId) => {
    const nextIds = await toggleWishlistId(destinationId, user?.id || null);
    setWishlistIds(nextIds);
    const saved = nextIds.includes(Number(destinationId));
    toast(saved ? 'Saved to your wishlist' : 'Removed from wishlist', saved ? 'success' : 'info');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        wishlistIds,
        login,
        register,
        logout,
        toggleWishlist,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
