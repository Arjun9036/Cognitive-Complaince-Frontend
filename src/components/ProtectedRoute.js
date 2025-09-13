// src/ProtectedRoute.js
import React from "react";
import { Navigate, useLocation } from "react-router-dom";

function ProtectedRoute({ children }) {
  const user = localStorage.getItem("currentUser");
  const location = useLocation();

  if (!user) {
    // Redirect to login, but remember where the user wanted to go
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  return children;
}

export default ProtectedRoute;
