import React from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../components/ui/AuthLayout";
import { FiShield, FiArrowLeft } from "react-icons/fi";

function SignupScreen() {
  const navigate = useNavigate();

  const footerLinks = (
    <div style={styles.linksRow}>
      <span style={styles.link} onClick={() => navigate("/login")}>
        Return to Login Page
      </span>
    </div>
  );

  return (
    <AuthLayout
      title="Self-Registration Disabled"
      subtitle="ASHA Worker accounts are created exclusively by System Administrators."
      toast={{ message: "", type: "info" }}
      onCloseToast={() => {}}
      footerLinks={footerLinks}
      illustrationType="signup"
    >
      <div style={styles.noticeCard}>
        <div style={styles.iconCircle}>
          <FiShield size={36} color="#1976D2" />
        </div>
        <h3 style={styles.heading}>System Administrator Onboarding Only</h3>
        <p style={styles.text}>
          In accordance with National Health Mission security guidelines, self-registration for ASHA Workers has been disabled.
        </p>
        <p style={styles.subtext}>
          Please contact your <strong>PHC System Administrator</strong> or District Health Officer to obtain your official <strong>Worker ID</strong> and <strong>Temporary Password</strong>.
        </p>

        <button style={styles.backBtn} onClick={() => navigate("/login")}>
          <FiArrowLeft style={{ marginRight: 8 }} /> Back to Secure Login
        </button>
      </div>
    </AuthLayout>
  );
}

const styles = {
  noticeCard: {
    textAlign: "center",
    padding: "24px 16px",
  },
  iconCircle: {
    width: "64px",
    height: "64px",
    borderRadius: "50%",
    backgroundColor: "#E3F2FD",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 16px auto",
  },
  heading: {
    margin: "0 0 12px 0",
    color: "#0D47A1",
    fontSize: "18px",
    fontWeight: "800",
  },
  text: {
    color: "#37474F",
    fontSize: "14px",
    lineHeight: "1.6",
    marginBottom: "12px",
  },
  subtext: {
    color: "#546E7A",
    fontSize: "13px",
    lineHeight: "1.5",
    marginBottom: "24px",
  },
  backBtn: {
    width: "100%",
    padding: "14px",
    borderRadius: "10px",
    border: "none",
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    fontSize: "15px",
    fontWeight: "800",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(25, 118, 210, 0.25)",
  },
  linksRow: {
    textAlign: "center",
    marginTop: "16px",
  },
  link: {
    color: "#1976D2",
    fontWeight: "700",
    fontSize: "13px",
    cursor: "pointer",
  },
};

export default SignupScreen;
