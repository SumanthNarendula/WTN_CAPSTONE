import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState({
    name: 'Dr. Anjali Rao',
    role: 'Faculty Admin',
    email: 'anjali.rao@college.edu',
  });

  function login(name = 'Dr. Anjali Rao', role = 'Faculty Admin') {
    setUser({
      name,
      role,
      email: `${name.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@college.edu`,
    });
  }

  function logout() {
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
