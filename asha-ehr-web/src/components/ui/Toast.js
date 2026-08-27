import React from "react";
import { FiCheckCircle, FiAlertTriangle, FiAlertCircle, FiInfo, FiX } from "react-icons/fi";

const Toast = ({ message = "", type = "success", onClose }) => {
  if (!message) return null;

  const getTypeStyles = () => {
    switch (type) {
      case "error":
        return {
          bg: "#FFEBEE",
          color: "#C62828",
          border: "#D32F2F",
          icon: <FiAlertCircle />,
        };
      case "warning":
        return {
          bg: "#FFF3E0",
          color: "#E65100",
          border: "#ED6C02",
          icon: <FiAlertTriangle />,
        };
      case "info":
        return {
          bg: "#E3F2FD",
          color: "#1565C0",
          border: "#1976D2",
          icon: <FiInfo />,
        };
      case "success":
      default:
        return {
          bg: "#E8F5E9",
          color: "#1B5E20",
          border: "#2E7D32",
          icon: <FiCheckCircle />,
        };
    }
  };

  const styleConfig = getTypeStyles();

  return (
    <div
      style={{
        ...toastStyle,
        backgroundColor: styleConfig.bg,
        color: styleConfig.color,
        borderLeft: `5px solid ${styleConfig.border}`,
      }}
      className="no-print"
    >
      <span style={{ fontSize: "18px", display: "flex", alignItems: "center" }}>
        {styleConfig.icon}
      </span>

      <span style={{ flex: 1, fontSize: "14px", fontWeight: "600" }}>{message}</span>

      {onClose && (
        <button style={closeBtnStyle} onClick={onClose} title="Dismiss">
          <FiX />
        </button>
      )}
    </div>
  );
};

const toastStyle = {
  position: "fixed",
  top: "24px",
  right: "24px",
  zIndex: 99999,
  padding: "14px 18px",
  borderRadius: "10px",
  boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
  display: "flex",
  alignItems: "center",
  gap: "12px",
  minWidth: "280px",
  maxWidth: "420px",
  animation: "fadeIn 0.25s ease",
};

const closeBtnStyle = {
  background: "transparent",
  border: "none",
  color: "inherit",
  fontSize: "18px",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  opacity: 0.8,
};

export default Toast;
