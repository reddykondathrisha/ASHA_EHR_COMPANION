import React from "react";
import { FaCheckCircle, FaExclamationCircle, FaInfoCircle, FaTimes } from "react-icons/fa";

const ToastNotification = ({ toast, show, message, type, onClose }) => {
  const isShown = toast?.show ?? show ?? false;
  const toastMessage = toast?.message ?? message ?? "";
  const toastType = toast?.type ?? type ?? "success";

  if (!isShown) return null;

  const isSuccess = toastType === "success";
  const isError = toastType === "error";
  const bgColor = isSuccess ? "#2E7D32" : isError ? "#C62828" : "#ED6C02";

  return (
    <div
      style={{
        position: "fixed",
        top: "24px",
        right: "24px",
        backgroundColor: bgColor,
        color: "#ffffff",
        padding: "14px 22px",
        borderRadius: "10px",
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.2)",
        zIndex: 999999,
        display: "flex",
        alignItems: "center",
        gap: "12px",
        fontSize: "14px",
        fontWeight: "600",
        animation: "slideIn 0.3s cubic-bezier(0.1, 0.9, 0.2, 1) forwards",
        borderLeft: "4px solid rgba(255, 255, 255, 0.4)"
      }}
    >
      {isSuccess && <FaCheckCircle size={18} />}
      {isError && <FaExclamationCircle size={18} />}
      {!isSuccess && !isError && <FaInfoCircle size={18} />}

      <span>{toastMessage}</span>

      <button
        onClick={onClose}
        style={{
          backgroundColor: "transparent",
          border: "none",
          color: "#ffffff",
          cursor: "pointer",
          marginLeft: "8px",
          display: "flex",
          alignItems: "center"
        }}
      >
        <FaTimes size={14} />
      </button>
    </div>
  );
};

export default ToastNotification;
