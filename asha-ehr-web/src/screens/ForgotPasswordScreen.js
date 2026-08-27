import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../components/ui/AuthLayout";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import { FiCreditCard, FiLock, FiEye, FiEyeOff, FiKey, FiCheckCircle, FiArrowLeft, FiRefreshCw } from "react-icons/fi";

function ForgotPasswordScreen() {
  const navigate = useNavigate();

  // Multi-step state: 'request' | 'verify' | 'reset'
  const [step, setStep] = useState("request");

  const [identity, setIdentity] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [maskedEmail, setMaskedEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [toast, setToast] = useState({ message: "", type: "info" });

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  useEffect(() => {
    let timer;
    if (resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // STEP 1: Request OTP
  const handleRequestOTP = async (e) => {
    e.preventDefault();
    const cleanIdentity = identity.trim();
    if (!cleanIdentity) {
      showToast("Please enter your Worker ID or Registered Email.", "error");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/forgot-password/request`, {
        identity: cleanIdentity,
        workerId: cleanIdentity,
        email: cleanIdentity,
      });

      const emailStr = response.data.maskedEmail || response.data.email || "your registered email";
      setMaskedEmail(emailStr);
      showToast(response.data.message || `Verification code sent to ${emailStr}`, "success");
      setStep("verify");
      setResendCooldown(30);
    } catch (error) {
      console.error("Forgot password request error:", error);
      const errorMsg = error.response?.data?.detail || "Worker account not found.";
      showToast(errorMsg, "error");
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResendOTP = async () => {
    if (resendCooldown > 0 || loading) return;
    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/forgot-password/request`, {
        identity: identity.trim(),
        workerId: identity.trim(),
        email: identity.trim(),
      });
      showToast(response.data.message || "New verification code sent successfully.", "success");
      setResendCooldown(30);
    } catch (error) {
      const errorMsg = error.response?.data?.detail || "Failed to resend verification code.";
      showToast(errorMsg, "error");
    } finally {
      setLoading(false);
    }
  };

  // STEP 2: Verify OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    const cleanOtp = otpCode.trim();
    if (!cleanOtp || cleanOtp.length !== 6) {
      showToast("Please enter the exact 6-digit verification code.", "error");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/forgot-password/verify-otp`, {
        identity: identity.trim(),
        otp: cleanOtp,
        otpCode: cleanOtp,
      });

      setResetToken(response.data.resetToken || "verified");
      showToast("OTP verified successfully! Please enter a new password.", "success");
      setStep("reset");
    } catch (error) {
      console.error("OTP verification error:", error);
      const errorMsg = error.response?.data?.detail || "Invalid or expired OTP code.";
      showToast(errorMsg, "error");
    } finally {
      setLoading(false);
    }
  };

  // STEP 3: Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (!newPassword || newPassword.length < 6) {
      showToast("New password must be at least 6 characters long.", "error");
      return;
    }

    if (newPassword !== confirmPassword) {
      showToast("New password and Confirm password do not match.", "error");
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/forgot-password/reset`, {
        identity: identity.trim(),
        resetToken,
        newPassword,
      });

      showToast("Password reset successful. Please login with your new password.", "success");
      setTimeout(() => {
        navigate("/login");
      }, 1200);
    } catch (error) {
      console.error("Reset password error:", error);
      const errorMsg = error.response?.data?.detail || "Failed to reset password. Please try again.";
      showToast(errorMsg, "error");
    } finally {
      setLoading(false);
    }
  };

  const footerLinks = (
    <div style={styles.linksRow}>
      <span style={styles.link} onClick={() => navigate("/login")}>
        <FiArrowLeft style={{ marginRight: 4 }} /> Return to Login Page
      </span>
    </div>
  );

  return (
    <AuthLayout
      title={
        step === "request"
          ? "Forgot Password"
          : step === "verify"
          ? "Verify OTP Code"
          : "Set New Password"
      }
      subtitle={
        step === "request"
          ? "Enter your Worker ID or Registered Email to receive an OTP code."
          : step === "verify"
          ? `Enter the 6-digit OTP code sent to ${maskedEmail || "your registered email"}.`
          : "Enter your new password below to regain secure account access."
      }
      toast={toast}
      onCloseToast={() => setToast({ message: "", type: "info" })}
      footerLinks={footerLinks}
      illustrationType="forgot"
    >
      {/* STEP 1: REQUEST OTP */}
      {step === "request" && (
        <form onSubmit={handleRequestOTP}>
          <Input
            label="Worker ID or Registered Email *"
            placeholder="e.g. ASH-1001 or radhika@nhm.gov.in"
            value={identity}
            onChange={(e) => setIdentity(e.target.value)}
            icon={<FiCreditCard style={{ color: "#1976D2" }} />}
            required
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={loading}
            style={styles.submitBtn}
            className="btn-ripple hover-lift"
          >
            📩 Send Verification Code (OTP)
          </Button>
        </form>
      )}

      {/* STEP 2: VERIFY OTP */}
      {step === "verify" && (
        <form onSubmit={handleVerifyOTP}>
          <Input
            label="6-Digit Verification Code (OTP) *"
            placeholder="Enter 6-digit code..."
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, "").slice(0, 6))}
            icon={<FiKey style={{ color: "#00ACC1" }} />}
            maxLength={6}
            required
          />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", marginTop: "4px" }}>
            <button
              type="button"
              onClick={handleResendOTP}
              disabled={resendCooldown > 0 || loading}
              style={{
                background: "none",
                border: "none",
                color: resendCooldown > 0 ? "#90A4AE" : "#1976D2",
                fontWeight: 600,
                fontSize: "13px",
                cursor: resendCooldown > 0 ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                gap: "4px"
              }}
            >
              <FiRefreshCw style={{ fontSize: "12px" }} />
              {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : "Resend OTP Code"}
            </button>
          </div>

          <div style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => setStep("request")}
              style={{ flex: 1 }}
            >
              Back
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              style={{ ...styles.submitBtn, flex: 2, marginTop: 0 }}
              className="btn-ripple hover-lift"
            >
              Verify OTP
            </Button>
          </div>
        </form>
      )}

      {/* STEP 3: RESET PASSWORD */}
      {step === "reset" && (
        <form onSubmit={handleResetPassword}>
          <div style={styles.passwordWrapper}>
            <Input
              label="New Password *"
              type={showNewPassword ? "text" : "password"}
              placeholder="Min. 6 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              icon={<FiLock style={{ color: "#1976D2" }} />}
              required
            />
            <button
              type="button"
              style={styles.eyeToggleBtn}
              onClick={() => setShowNewPassword(!showNewPassword)}
            >
              {showNewPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>

          <div style={styles.passwordWrapper}>
            <Input
              label="Confirm New Password *"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              icon={<FiLock style={{ color: "#26A69A" }} />}
              required
            />
            <button
              type="button"
              style={styles.eyeToggleBtn}
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={loading}
            style={styles.submitBtn}
            className="btn-ripple hover-lift"
          >
            <FiCheckCircle style={{ marginRight: 6 }} /> Reset Password & Login
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}

const styles = {
  submitBtn: {
    width: "100%",
    marginTop: "20px",
    padding: "13px",
    fontSize: "14px",
    fontWeight: "700",
  },
  linksRow: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    marginTop: "16px",
    fontSize: "13px",
  },
  link: {
    color: "#1976D2",
    fontWeight: "600",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    transition: "color 0.2s ease",
  },
  passwordWrapper: {
    position: "relative",
  },
  eyeToggleBtn: {
    position: "absolute",
    right: "12px",
    top: "38px",
    background: "transparent",
    border: "none",
    color: "#78909C",
    fontSize: "16px",
    cursor: "pointer",
    zIndex: 2,
  },
};

export default ForgotPasswordScreen;
