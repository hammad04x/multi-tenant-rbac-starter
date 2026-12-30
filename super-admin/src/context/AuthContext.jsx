import React, { createContext, useContext, useState, useEffect } from "react";
import { encryptPassword } from "@/lib/cryptoUtils";
import { getSuperAdminProfile } from "@/lib/fetcher";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const verifySession = async () => {
      const res = await getSuperAdminProfile();
      if (!active) return;

      if (!res?.error && res?.data?.data) {
        setAdmin(res.data.data);
      } else {
        setAdmin(null);
      }
      setLoading(false);
    };

    verifySession();
    return () => {
      active = false;
    };
  }, []);

  const updateUser = (data) => {
    setAdmin(data);
  };

  const logout = () => {
    setAdmin(null);
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        loading,
        updateUser,
        logout,
        encryptPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
