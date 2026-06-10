'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface UserProfile {
  id: string;
  username: string;
  fullName: string | null;
  avatarUrl: string | null;
  exploredScore: number;
  countriesVisited: string[];
  createdAt?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  activeUser: UserProfile;
  loading: boolean;
  login: (username: string) => Promise<UserProfile>;
  signup: (username: string, fullName: string, avatarUrl: string, countriesVisited: string[]) => Promise<UserProfile>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
}

const DEFAULT_USER: UserProfile = {
  id: 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
  username: 'explorer_denil',
  fullName: 'Denil S.',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
  exploredScore: 840,
  countriesVisited: ['Japan', 'Chile', 'Switzerland', 'Tanzania'],
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Load user from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('terraseeker_user');
      if (stored) {
        try {
          setUser(JSON.parse(stored));
        } catch (e) {
          console.error('Failed to parse stored user:', e);
          localStorage.removeItem('terraseeker_user');
        }
      }
      setLoading(false);
    }
  }, []);

  const login = async (username: string): Promise<UserProfile> => {
    const res = await fetch('http://localhost:3001/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username }),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || 'Login failed. Please check your username.');
    }

    const profileData: UserProfile = await res.json();
    setUser(profileData);
    localStorage.setItem('terraseeker_user', JSON.stringify(profileData));
    return profileData;
  };

  const signup = async (
    username: string,
    fullName: string,
    avatarUrl: string,
    countriesVisited: string[],
  ): Promise<UserProfile> => {
    const res = await fetch('http://localhost:3001/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username,
        fullName,
        avatarUrl,
        countriesVisited,
      }),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || 'Registration failed. Username may be taken.');
    }

    const profileData: UserProfile = await res.json();
    setUser(profileData);
    localStorage.setItem('terraseeker_user', JSON.stringify(profileData));
    return profileData;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('terraseeker_user');
  };

  const refreshProfile = async () => {
    if (!user) return;
    try {
      const res = await fetch(`http://localhost:3001/api/auth/profile/${user.id}`);
      if (res.ok) {
        const updated = await res.json();
        setUser(updated);
        localStorage.setItem('terraseeker_user', JSON.stringify(updated));
      }
    } catch (e) {
      console.warn('Could not refresh profile:', e);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        activeUser: user || DEFAULT_USER,
        loading,
        login,
        signup,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
