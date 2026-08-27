import React from "react";
import { FiLoader } from "react-icons/fi";

const Button = ({
  children,
  variant = "primary", // primary | secondary | danger | success | outline
  size = "md", // sm | md | lg
  loading = false,
  disabled = false,
  icon = null,
  onClick,
  type = "button",
  style = {},
  className = "",
  title = "",
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case "secondary":
        return {
          backgroundColor: "#0D47A1",
          color: "#FFFFFF",
          border: "none",
        };
      case "danger":
        return {
          backgroundColor: "#D32F2F",
          color: "#FFFFFF",
          border: "none",
          boxShadow: "0 2px 8px rgba(211, 47, 47, 0.25)",
        };
      case "success":
        return {
          backgroundColor: "#2E7D32",
          color: "#FFFFFF",
          border: "none",
          boxShadow: "0 2px 8px rgba(46, 125, 50, 0.25)",
        };
      case "outline":
        return {
          backgroundColor: "transparent",
          color: "#1976D2",
          border: "1px solid #CFD8DC",
        };
      case "primary":
      default:
        return {
          backgroundColor: "#1976D2",
          color: "#FFFFFF",
          border: "none",
          boxShadow: "0 2px 8px rgba(25, 118, 210, 0.25)",
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case "sm":
        return { padding: "6px 12px", fontSize: "12px", borderRadius: "6px" };
      case "lg":
        return { padding: "12px 24px", fontSize: "16px", borderRadius: "10px" };
      case "md":
      default:
        return { padding: "9px 18px", fontSize: "14px", borderRadius: "8px" };
    }
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      title={title}
      style={{
        ...baseStyle,
        ...getVariantStyles(),
        ...getSizeStyles(),
        opacity: disabled || loading ? 0.65 : 1,
        cursor: disabled || loading ? "not-allowed" : "pointer",
        ...style,
      }}
      className={className}
    >
      {loading ? (
        <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <FiLoader style={{ animation: "spin 1s linear infinite" }} /> Loading...
        </span>
      ) : (
        <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          {icon && <span style={{ display: "flex", alignItems: "center" }}>{icon}</span>}
          {children}
        </span>
      )}
    </button>
  );
};

const baseStyle = {
  fontWeight: "700",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  transition: "all 0.2s ease",
  outline: "none",
  fontFamily: "inherit",
};

export default Button;
