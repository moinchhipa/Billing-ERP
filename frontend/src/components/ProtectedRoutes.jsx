import React, { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import  apiFetch  from "../api/api.js";
import Loader from "./ui/Loader";

const ProtectedRoutes = () => {
  const [isValid, setIsValid] = useState(null);

  useEffect(() => {
    const checkUser = async () => {
      try {
        const response = await apiFetch(
          "/api/auth/check-auth",
          {
            method: "GET",
          }
        );

        console.log("Response:", response);

        setIsValid(response.ok);
      } catch (error) {
        console.error(error);
        setIsValid(false);
      }
    };

    checkUser();
  }, []);

if (isValid === null) {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <Loader text="Authenticating..." />
    </div>
  );
}

  return isValid ? <Outlet /> : <Navigate to="/" />;
};

export default ProtectedRoutes;