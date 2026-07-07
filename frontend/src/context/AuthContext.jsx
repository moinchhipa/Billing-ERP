// src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from "react";
import apiFetch from "../api/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCurrentUser = async () => {
    try {
      // Assuming your /api/users endpoint returns the current profile 
      // or you have a dedicated /api/auth/me endpoint
      const response = await apiFetch("/api/users", { method: "GET" }); 
      
      if (response.ok) {
        const result = await response.json();
        setCurrentUser(result.data[0]); 
        console.log("Current user fetched:", result.data[0]);
      }
    } catch (error) {
      console.error("Error fetching global user state:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  return (
    <AuthContext.Provider value={{ currentUser, loading, fetchCurrentUser }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook for quick access in components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};