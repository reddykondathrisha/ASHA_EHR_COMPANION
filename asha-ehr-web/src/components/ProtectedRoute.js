import React from "react";
import { Navigate, useLocation } from "react-router-dom";

function ProtectedRoute({ children, allowedRoles }) {
  const location = useLocation();
  const token = localStorage.getItem("token");
  const rawRole = (localStorage.getItem("role") || "worker").toLowerCase().trim();

  // Validate authentication token
  if (!token || token === "null" || token === "undefined" || !token.trim()) {
    return <Navigate to="/login" replace />;
  }

  // Mandatory password change check for first login
  const firstLogin = localStorage.getItem("firstLogin") === "true";
  if (firstLogin && location.pathname !== "/change-password") {
    return <Navigate to="/change-password" replace />;
  }

  // Normalize userRole to ensure consistent role checks
  let userRole = "worker";
  if (rawRole === "admin" || rawRole.startsWith("admin") || rawRole === "adm") {
    userRole = "admin";
  } else if (rawRole === "doctor" || rawRole.startsWith("doc")) {
    userRole = "doctor";
  } else {
    userRole = "worker";
  }

  // Role authorization check
  if (allowedRoles && Array.isArray(allowedRoles)) {
    const normalizedAllowed = allowedRoles.map((r) => r.toLowerCase().trim());
    const isAllowed = normalizedAllowed.some((role) => {
      if (role === "worker" && userRole === "worker") return true;
      if (role === "admin" && userRole === "admin") return true;
      if (role === "doctor" && userRole === "doctor") return true;
      return role === userRole || role === rawRole;
    });

    if (!isAllowed) {
      if (userRole === "admin") {
        if (!location.pathname.startsWith("/admin")) {
          return <Navigate to="/admin" replace />;
        }
      } else if (userRole === "worker") {
        if (location.pathname !== "/dashboard") {
          return <Navigate to="/dashboard" replace />;
        }
      } else {
        return <Navigate to="/dashboard" replace />;
      }
    }
  }

  return children;
}

export default ProtectedRoute;
