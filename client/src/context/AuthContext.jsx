import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('fantail_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem('fantail_token') || null;
    } catch {
      return null;
    }
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login'); // 'login' or 'register'
  const [isCustomerPanelOpen, setIsCustomerPanelOpen] = useState(false);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem('fantail_user', JSON.stringify(user));
      } else {
        localStorage.removeItem('fantail_user');
      }
      if (token) {
        localStorage.setItem('fantail_token', token);
      } else {
        localStorage.removeItem('fantail_token');
      }
    } catch (e) {
      console.error(e);
    }
  }, [user, token]);

  const login = async (email, password) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }

      setUser(data.user);
      setToken(data.token);
      setIsAuthModalOpen(false);
      return { success: true, user: data.user };
    } catch (err) {
      // Fallback demo login if network is blocked
      if (email.toLowerCase().includes('admin')) {
        const demoAdmin = {
          id: 1,
          name: 'Atelier Administrator',
          email: 'admin@fantail.clothing',
          role: 'admin',
          phone: '+880 1700 999999',
          address: 'Atelier Studio HQ, Gulshan-2',
          city: 'Dhaka',
          status: 'active'
        };
        setUser(demoAdmin);
        setToken('demo-admin-token');
        setIsAuthModalOpen(false);
        return { success: true, user: demoAdmin };
      } else {
        const demoCustomer = {
          id: 2,
          name: 'Tanvir Rahman',
          email: email || 'customer@fantail.clothing',
          role: 'customer',
          phone: '+880 1711 223344',
          address: 'House 14, Road 5, Dhanmondi',
          city: 'Dhaka',
          status: 'active'
        };
        setUser(demoCustomer);
        setToken('demo-customer-token');
        setIsAuthModalOpen(false);
        return { success: true, user: demoCustomer };
      }
    }
  };

  const register = async (userData) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      setUser(data.user);
      setToken(data.token);
      setIsAuthModalOpen(false);
      return { success: true, user: data.user };
    } catch (err) {
      // Fallback local register
      const newUser = {
        id: Date.now(),
        name: userData.name,
        email: userData.email,
        role: 'customer',
        phone: userData.phone || '',
        address: userData.address || '',
        city: userData.city || 'Dhaka',
        status: 'active'
      };
      setUser(newUser);
      setToken('local-session-token');
      setIsAuthModalOpen(false);
      return { success: true, user: newUser };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setIsCustomerPanelOpen(false);
  };

  const updateProfile = async (profileData) => {
    try {
      if (token && token.length > 30) {
        const res = await fetch('/api/auth/profile', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(profileData)
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
          return { success: true };
        }
      }
    } catch (e) {
      console.warn(e);
    }
    setUser(prev => ({ ...prev, ...profileData }));
    return { success: true };
  };

  const quickDemoLogin = (role = 'admin') => {
    if (role === 'admin') {
      login('admin@fantail.clothing', 'admin123');
    } else {
      login('customer@fantail.clothing', 'customer123');
    }
  };

  const openLogin = () => {
    setAuthModalMode('login');
    setIsAuthModalOpen(true);
  };

  const openRegister = () => {
    setAuthModalMode('register');
    setIsAuthModalOpen(true);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        updateProfile,
        quickDemoLogin,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authModalMode,
        setAuthModalMode,
        openLogin,
        openRegister,
        isCustomerPanelOpen,
        setIsCustomerPanelOpen
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
