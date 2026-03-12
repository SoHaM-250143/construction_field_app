import { createContext, useContext, useState, useCallback } from 'react';
import { MOCK_CREDENTIALS } from '../constants';
import { delay } from '../utils';

const AuthContext = createContext(null);

// Load registered users from localStorage (persists across refreshes)
function loadRegistry() {
  try {
    const raw = localStorage.getItem('cfm_registry');
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveRegistry(registry) {
  localStorage.setItem('cfm_registry', JSON.stringify(registry));
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = sessionStorage.getItem('cfm_user');
      return stored ? JSON.parse(stored) : null;
    } catch { return null; }
  });
  const [loading, setLoading] = useState(false);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    await delay(900);
    setLoading(false);

    const normalizedEmail = email.toLowerCase().trim();

    // Check registered users first
    const registry = loadRegistry();
    const registered = registry.find(
      u => u.email === normalizedEmail && u.password === password
    );

    if (registered) {
      const userData = {
        id: registered.id,
        name: registered.fullName,
        email: registered.email,
        role: registered.role,
        avatar: registered.fullName.charAt(0).toUpperCase(),
      };
      setUser(userData);
      sessionStorage.setItem('cfm_user', JSON.stringify(userData));
      return { success: true };
    }

    // Fall back to built-in demo credentials
    if (
      normalizedEmail === MOCK_CREDENTIALS.email &&
      password === MOCK_CREDENTIALS.password
    ) {
      const userData = {
        id: 'usr-demo',
        name: 'Site Engineer',
        email: normalizedEmail,
        role: 'Field Manager',
        avatar: 'S',
      };
      setUser(userData);
      sessionStorage.setItem('cfm_user', JSON.stringify(userData));
      return { success: true };
    }

    return {
      success: false,
      error: 'Incorrect email or password. Please try again.',
    };
  }, []);

  const register = useCallback(async ({ fullName, email, password, role, phone }) => {
    setLoading(true);
    await delay(1000);
    setLoading(false);

    const normalizedEmail = email.toLowerCase().trim();
    const registry = loadRegistry();

    // Check duplicate
    if (registry.some(u => u.email === normalizedEmail)) {
      return { success: false, error: 'An account with this email already exists.' };
    }

    const newUser = {
      id: `usr-${Date.now()}`,
      fullName: fullName.trim(),
      email: normalizedEmail,
      password,          // In a real app this would be hashed server-side
      role: role || 'Field Manager',
      phone: phone || '',
      createdAt: new Date().toISOString(),
    };

    const updated = [...registry, newUser];
    saveRegistry(updated);

    // Auto-login after registration
    const userData = {
      id: newUser.id,
      name: newUser.fullName,
      email: newUser.email,
      role: newUser.role,
      avatar: newUser.fullName.charAt(0).toUpperCase(),
    };
    setUser(userData);
    sessionStorage.setItem('cfm_user', JSON.stringify(userData));

    return { success: true };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    sessionStorage.removeItem('cfm_user');
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
