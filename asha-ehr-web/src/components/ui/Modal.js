import React from "react";
import { FiX } from "react-icons/fi";

const Modal = ({
  show,
  isOpen = false,
  onClose,
  title = "",
  subtitle = "",
  children,
  maxWidth = "540px",
  footer = null,
}) => {
  const isVisible = isOpen || show;
  if (!isVisible) return null;

  return (
    <div style={backdropStyle} className="no-print">
      <div style={{ ...modalStyle, maxWidth }} className="mobile-full-modal">
        <div style={headerStyle}>
          <div>
            {title && <h3 style={titleStyle}>{title}</h3>}
            {subtitle && <p style={subtitleStyle}>{subtitle}</p>}
          </div>
          <button style={closeBtnStyle} onClick={onClose} title="Close Modal">
            <FiX />
          </button>
        </div>

        <div style={bodyStyle}>{children}</div>

        {footer && <div style={footerStyle}>{footer}</div>}
      </div>
    </div>
  );
};

const backdropStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(15, 23, 42, 0.6)",
  backdropFilter: "blur(4px)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 99999,
};

const modalStyle = {
  backgroundColor: "#FFFFFF",
  borderRadius: "16px",
  width: "92%",
  maxHeight: "90vh",
  overflowY: "auto",
  padding: "24px",
  boxShadow: "0 20px 40px rgba(0, 0, 0, 0.25)",
  border: "1px solid #ECEFF1",
  animation: "fadeIn 0.2s ease",
  boxSizing: "border-box",
};

const headerStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "16px",
  borderBottom: "1px solid #ECEFF1",
  paddingBottom: "12px",
};

const titleStyle = {
  fontSize: "18px",
  fontWeight: "700",
  color: "#0D47A1",
  margin: 0,
};

const subtitleStyle = {
  fontSize: "12px",
  color: "#78909C",
  margin: "2px 0 0 0",
};

const closeBtnStyle = {
  background: "transparent",
  border: "none",
  fontSize: "22px",
  color: "#90A4AE",
  cursor: "pointer",
};

const bodyStyle = {
  marginBottom: "16px",
};

const footerStyle = {
  display: "flex",
  justifyContent: "flex-end",
  gap: "12px",
  borderTop: "1px solid #ECEFF1",
  paddingTop: "14px",
};

export default Modal;
