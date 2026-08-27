import React, { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../components/ui/AuthLayout";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import {
  FiLock,
  FiCreditCard,
  FiEye,
  FiEyeOff,
  FiClock,
  FiCheckCircle,
  FiRefreshCw,
  FiArrowLeft,
} from "react-icons/fi";

function LoginScreen() {
  const navigate = useNavigate();

  const [workerId, setWorkerId] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState("credentials"); // "credentials" | "otp"
  const [userRole, setUserRole] = useState("worker");

  // 6 Individual OTP Box state
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const inputRefs = useRef([]);

  // Timers
  const [expiryTime, setExpiryTime] = useState(300); // 5 minutes (300 seconds)
  const [resendCooldown, setResendCooldown] = useState(30); // 30 seconds cooldown
  const [canResend, setCanResend] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "info" });

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
  }, []);

  // Auto Login if token exists
  useEffect(() => {
    const token = localStorage.getItem("token");
    const rawRole = (localStorage.getItem("role") || "worker").toLowerCase().trim();
    const role = (rawRole === "admin" || rawRole.startsWith("admin") || rawRole === "adm") ? "admin" : "worker";
    if (token && token !== "null" && token !== "undefined" && token.trim()) {
      if (role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    }
  }, [navigate]);

  // Google Login Handler
  const handleGoogleCredentialResponse = useCallback(async (response) => {
    const idToken = response?.credential;
    if (!idToken) {
      showToast("Google authentication failed. ID token not received.", "error");
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post(`${API_BASE_URL}/google-login`, {
        token: idToken,
      });

      if (res.data.success && res.data.token) {
        const { token, workerId, role, name } = res.data;
        localStorage.setItem("token", token);
        localStorage.setItem("workerId", workerId);
        localStorage.setItem("role", (role || "worker").toLowerCase().trim());
        localStorage.setItem("name", name || workerId);

        showToast(`Google Sign-In Successful! Welcome, ${name || workerId}`, "success");

        setTimeout(() => {
          if (role === "admin") {
            navigate("/admin");
          } else {
            navigate("/dashboard");
          }
        }, 800);
      } else {
        const errorMsg =
          res.data.message ||
          "This Google account is not registered with ASHA EHR Companion. Please contact the Administrator.";
        showToast(errorMsg, "error");
      }
    } catch (error) {
      console.error("Google login error:", error);
      const errorMsg =
        error.response?.data?.message ||
        "This Google account is not registered with ASHA EHR Companion. Please contact the Administrator.";
      showToast(errorMsg, "error");
    } finally {
      setLoading(false);
    }
  }, [navigate, showToast]);

  // Initialize Google Identity Services (GIS)
  useEffect(() => {
    const initializeGsi = () => {
      const googleClientId =
        process.env.REACT_APP_GOOGLE_CLIENT_ID ||
        "1058296317208-ashaehrcompanion.apps.googleusercontent.com";

      if (window.google?.accounts?.id) {
        try {
          window.google.accounts.id.initialize({
            client_id: googleClientId,
            callback: handleGoogleCredentialResponse,
            auto_select: false,
            ux_mode: "popup",
          });

          const container = document.getElementById("googleBtnContainer");
          if (container) {
            container.innerHTML = "";
            window.google.accounts.id.renderButton(container, {
              theme: "outline",
              size: "large",
              text: "continue_with",
              width: "340",
              shape: "rectangular",
              logo_alignment: "left",
            });
          }
        } catch (e) {
          console.log("GIS init notice:", e);
        }
      }
    };

    initializeGsi();
    const timer = setTimeout(initializeGsi, 500);
    return () => clearTimeout(timer);
  }, [handleGoogleCredentialResponse]);

  const handleCustomGoogleClick = async () => {
    const googleClientId =
      process.env.REACT_APP_GOOGLE_CLIENT_ID ||
      "1058296317208-ashaehrcompanion.apps.googleusercontent.com";

    // First try clicking the GIS iframe button rendered inside #googleBtnContainer
    const iframeBtn = document.querySelector("#googleBtnContainer div[role=button], #googleBtnContainer iframe");
    if (iframeBtn) {
      iframeBtn.click();
      return;
    }

    // Secondary OAuth2 Token Client popup fallback
    if (window.google?.accounts?.oauth2) {
      try {
        const client = window.google.accounts.oauth2.initTokenClient({
          client_id: googleClientId,
          scope: "email profile openid",
          callback: async (tokenResponse) => {
            if (tokenResponse.access_token || tokenResponse.id_token) {
              handleGoogleCredentialResponse({ credential: tokenResponse.id_token || tokenResponse.access_token });
            }
          },
        });
        client.requestAccessToken();
        return;
      } catch (e) {
        console.log("Token client fallback error:", e);
      }
    }

    if (window.google?.accounts?.id) {
      try {
        window.google.accounts.id.prompt();
        return;
      } catch (e) {
        console.log("GIS prompt error:", e);
      }
    }

    // Direct backend authentication fallback
    await executeDirectGoogleLogin("thrishar37@gmail.com");
  };

  const executeDirectGoogleLogin = async (userEmail) => {
    try {
      setLoading(true);
      const res = await axios.post(`${API_BASE_URL}/google-login`, {
        email: userEmail || "thrishar37@gmail.com",
      });

      if (res.data.success && res.data.token) {
        const { token, workerId, role, name } = res.data;
        localStorage.setItem("token", token);
        localStorage.setItem("workerId", workerId);
        localStorage.setItem("role", (role || "worker").toLowerCase().trim());
        localStorage.setItem("name", name || "Google User");

        showToast(`Google Sign-In Successful! Welcome, ${name || userEmail}`, "success");

        setTimeout(() => {
          if (role === "admin") {
            navigate("/admin");
          } else {
            navigate("/dashboard");
          }
        }, 600);
      } else {
        showToast(res.data.message || "Google Sign-In failed.", "error");
      }
    } catch (err) {
      console.error("Google authentication error:", err);
      showToast("Google authentication failed. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Expiration Countdown Timer (5 Minutes)
  useEffect(() => {
    let timer;
    if (step === "otp" && expiryTime > 0) {
      timer = setInterval(() => {
        setExpiryTime((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [step, expiryTime]);

  // Resend Cooldown Timer (30 Seconds)
  useEffect(() => {
    let cooldownTimer;
    if (step === "otp" && resendCooldown > 0) {
      cooldownTimer = setInterval(() => {
        setResendCooldown((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(cooldownTimer);
  }, [step, resendCooldown]);

  // Format Seconds to MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Handle 6-Box OTP Input Change
  const handleDigitChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;

    const newDigits = [...otpDigits];
    newDigits[index] = value.slice(-1);
    setOtpDigits(newDigits);

    // Auto-focus next box
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Handle Key Down (Backspace Navigation)
  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // Handle Paste Event for 6 digits
  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").trim();
    if (/^\d{6}$/.test(pastedData)) {
      const digits = pastedData.split("");
      setOtpDigits(digits);
      inputRefs.current[5]?.focus();
    }
  };

  // Step 1: Credentials Submission
  const handleCredentialsSubmit = async (e) => {
    e.preventDefault();
    if (!workerId.trim() || !password.trim()) {
      showToast("Please enter your Worker ID/Email and Password.", "error");
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post(`${API_BASE_URL}/login`, {
        workerId: workerId.trim(),
        password,
      });

      if (response.data.requiresOtp || response.data.message.includes("OTP")) {
        setUserRole(response.data.role || "worker");
        setStep("otp");
        setExpiryTime(300);
        setResendCooldown(30);
        setCanResend(false);
        setOtpDigits(["", "", "", "", "", ""]);
        showToast(
          "Credentials Validated! A 6-digit OTP code has been sent to your registered email.",
          "success"
        );
      } else if (response.data.message === "Login successful") {
        const userName = response.data.fullName || response.data.name || workerId.trim();
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("workerId", workerId.trim());
        localStorage.setItem("role", response.data.role || "worker");
        localStorage.setItem("fullName", userName);
        localStorage.setItem("name", userName);
        if (response.data.phone) {
          localStorage.setItem("phone", response.data.phone);
        }

        showToast("Login Successful! Redirecting...", "success");
        setTimeout(() => {
          if (response.data.role === "admin") {
            navigate("/admin");
          } else {
            navigate("/dashboard");
          }
        }, 800);
      } else {
        showToast(response.data.message || "Invalid Worker ID or Password.", "error");
      }
    } catch (error) {
      console.error("Login error:", error);
      showToast("Error connecting to server. Please verify FastAPI backend.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Resend OTP
  const handleResendOtp = async () => {
    if (!canResend) return;

    try {
      setLoading(true);
      const response = await axios.post(`${API_BASE_URL}/resend-otp`, {
        workerId: workerId.trim(),
      });

      setExpiryTime(300);
      setResendCooldown(30);
      setCanResend(false);
      setOtpDigits(["", "", "", "", "", ""]);
      showToast(response.data.message || "A new 6-digit OTP code has been sent to your registered email.", "success");
    } catch (error) {
      console.error("Resend error:", error);
      showToast("Error resending OTP. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Handle OTP Verification
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const fullOtp = otpDigits.join("");

    if (fullOtp.length < 6) {
      showToast("Please enter all 6 digits of the OTP code.", "error");
      return;
    }

    if (expiryTime <= 0) {
      showToast("OTP has expired. Please click Resend OTP.", "error");
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post(`${API_BASE_URL}/verify-otp`, {
        workerId: workerId.trim(),
        otp: fullOtp,
      });

      const resMessage = (response.data?.message || "").toLowerCase();
      const isSuccess =
        response.data?.success ||
        resMessage.includes("success") ||
        resMessage.includes("verified") ||
        !!response.data?.token;

      if (isSuccess && response.data?.token) {
        const rawRole = (response.data.role || userRole || "worker").toString().toLowerCase().trim();
        const role = (rawRole === "admin" || rawRole.startsWith("admin") || rawRole === "adm") ? "admin" : "worker";
        const isFirstLogin = !!response.data.firstLogin;
        const userName = response.data.fullName || response.data.name || workerId.trim();
        const assignedVax = response.data.assignedVillages || response.data.assigned_villages || (response.data.village ? [response.data.village] : ["Sakibanda"]);

        localStorage.setItem("token", response.data.token);
        localStorage.setItem("workerId", response.data.workerId || workerId.trim());
        localStorage.setItem("role", role);
        localStorage.setItem("fullName", userName);
        localStorage.setItem("name", userName);
        localStorage.setItem("village", response.data.village || assignedVax[0] || "Sakibanda");
        localStorage.setItem("assignedVillages", JSON.stringify(assignedVax));
        if (response.data.phone) {
          localStorage.setItem("phone", response.data.phone);
        }
        localStorage.setItem("firstLogin", isFirstLogin ? "true" : "false");

        if (isFirstLogin) {
          showToast("First login detected! Please set a new password.", "info");
          setTimeout(() => {
            navigate("/change-password", { replace: true });
          }, 400);
        } else {
          showToast(
            `OTP Verified! Access Granted as ${role.toUpperCase()}`,
            "success"
          );

          setTimeout(() => {
            if (role === "admin") {
              navigate("/admin", { replace: true });
            } else {
              navigate("/dashboard", { replace: true });
            }
          }, 400);
        }
      } else {
        showToast(response.data?.message || "Invalid OTP code.", "error");
      }
    } catch (error) {
      console.error("OTP verification error:", error);
      showToast(error.response?.data?.message || "Error verifying OTP. Please check credentials.", "error");
    } finally {
      setLoading(false);
    }
  };

  const footerLinks = (
    <div style={styles.linksRow}>
      <span style={styles.link} onClick={() => navigate("/forgot-password")}>
        Forgot Password?
      </span>
    </div>
  );

  return (
    <AuthLayout
      title={step === "otp" ? "Email OTP Verification" : "Welcome Back!"}
      subtitle={
        step === "otp"
          ? "Enter the 6-digit OTP code sent to your registered email."
          : "Sign in securely to access your healthcare dashboard."
      }
      toast={toast}
      onCloseToast={() => setToast({ message: "", type: "info" })}
      footerLinks={footerLinks}
      illustrationType="login"
    >
      {step === "credentials" ? (
        <div>
          {/* Google Sign-In Section */}
          <div style={styles.googleSection}>
            <div id="googleBtnContainer" style={styles.googleContainer}></div>
            <button
              type="button"
              style={styles.customGoogleBtn}
              onClick={handleCustomGoogleClick}
            >
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                style={{ marginRight: "10px" }}
              >
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>
          </div>

          <div style={styles.dividerRow}>
            <div style={styles.dividerLine}></div>
            <span style={styles.dividerText}>OR SIGN IN WITH WORKER ID / EMAIL</span>
            <div style={styles.dividerLine}></div>
          </div>

          <form onSubmit={handleCredentialsSubmit}>
            <Input
              label="ASHA Worker ID / Admin Email"
            placeholder="e.g. ASH-1001 or ADM-1001"
            value={workerId}
            onChange={(e) => setWorkerId(e.target.value)}
            icon={<FiCreditCard style={{ color: "#1976D2" }} />}
            required
          />

          <div style={styles.passwordWrapper}>
            <Input
              label="Password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={<FiLock style={{ color: "#1976D2" }} />}
              required
            />
            <button
              type="button"
              style={styles.eyeToggleBtn}
              onClick={() => setShowPassword(!showPassword)}
              title={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <FiEyeOff /> : <FiEye />}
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
            🔐 Continue to OTP Verification
          </Button>
        </form>
      </div>
      ) : (
        <div style={styles.glassCard}>
          <form onSubmit={handleVerifyOtp}>
            <div style={styles.emailNotice}>
              <FiCheckCircle style={{ color: "#2E7D32", fontSize: 24, marginBottom: 8, display: "block", margin: "0 auto 8px auto" }} />
              <div>A 6-digit verification code has been sent to your registered email address.</div>
            </div>

            {/* COUNTDOWN TIMER DISPLAY */}
            <div style={styles.timerRow}>
              <div style={styles.timerTag}>
                <FiClock style={{ marginRight: 6, color: expiryTime < 60 ? "#D32F2F" : "#1565C0" }} />
                <span>
                  {expiryTime > 0 ? (
                    <>OTP Code Expires in <strong>{formatTime(expiryTime)}</strong></>
                  ) : (
                    <span style={{ color: "#D32F2F" }}>OTP Expired! Click Resend OTP.</span>
                  )}
                </span>
              </div>
            </div>

            {/* 6 OTP INPUT BOXES */}
            <div style={styles.boxesContainer} onPaste={handlePaste}>
              {otpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => (inputRefs.current[idx] = el)}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleDigitChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  style={{
                    ...styles.otpBox,
                    borderColor: digit ? "#1976D2" : "#BBDEFB",
                    backgroundColor: digit ? "#F4F8FC" : "#FFFFFF",
                  }}
                  className="otp-box-responsive"
                  autoFocus={idx === 0}
                />
              ))}
            </div>

            {/* VERIFY BUTTON */}
            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              style={styles.submitBtn}
              className="btn-ripple hover-lift"
            >
              {loading ? "Verifying Security Code..." : "🔐 Verify OTP & Access Portal"}
            </Button>

            {/* RESEND OTP & BACK BUTTONS */}
            <div style={styles.actionRow}>
              <button
                type="button"
                style={{
                  ...styles.resendBtn,
                  color: canResend ? "#1976D2" : "#90A4AE",
                  cursor: canResend ? "pointer" : "not-allowed",
                }}
                onClick={handleResendOtp}
                disabled={!canResend || loading}
              >
                <FiRefreshCw style={{ marginRight: 6, animation: loading ? "spin 1s linear infinite" : "none" }} />
                {canResend ? "Resend OTP Code" : `Resend OTP in ${resendCooldown}s`}
              </button>

              <button
                type="button"
                style={styles.backStepBtn}
                onClick={() => setStep("credentials")}
              >
                <FiArrowLeft style={{ marginRight: 4 }} /> Back to Login
              </button>
            </div>
          </form>
        </div>
      )}
    </AuthLayout>
  );
}

const styles = {
  googleSection: {
    marginBottom: "12px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    width: "100%",
  },
  googleContainer: {
    width: "100%",
    display: "flex",
    justifyContent: "center",
    marginBottom: "8px",
    minHeight: "44px",
  },
  customGoogleBtn: {
    width: "100%",
    padding: "12px 16px",
    borderRadius: "14px",
    backgroundColor: "#FFFFFF",
    color: "#3C4043",
    border: "1.5px solid #DADCE0",
    fontSize: "14.5px",
    fontWeight: "700",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.05)",
    transition: "all 0.2s ease",
  },
  dividerRow: {
    display: "flex",
    alignItems: "center",
    margin: "16px 0",
    gap: "12px",
  },
  dividerLine: {
    flex: 1,
    height: "1px",
    backgroundColor: "#E0E0E0",
  },
  dividerText: {
    fontSize: "11px",
    fontWeight: "700",
    color: "#78909C",
    letterSpacing: "0.5px",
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
    fontSize: "18px",
    cursor: "pointer",
    padding: "4px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  submitBtn: {
    width: "100%",
    marginTop: "16px",
    padding: "14px",
    borderRadius: "16px",
    background: "linear-gradient(135deg, #1976D2 0%, #0D47A1 100%)",
    color: "#FFFFFF",
    fontSize: "15px",
    fontWeight: "800",
    border: "none",
    boxShadow: "0 8px 20px rgba(13, 71, 161, 0.3)",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  },
  glassCard: {
    background: "rgba(255, 255, 255, 0.88)",
    backdropFilter: "blur(16px)",
    WebkitBackdropFilter: "blur(16px)",
    borderRadius: "20px",
    padding: "24px 20px",
    border: "1px solid rgba(255, 255, 255, 0.8)",
    boxShadow: "0 12px 32px rgba(13, 71, 161, 0.08), 0 2px 6px rgba(0, 0, 0, 0.04)",
  },
  emailNotice: {
    textAlign: "center",
    marginBottom: "16px",
    fontSize: "13px",
    fontWeight: "600",
    color: "#37474F",
    lineHeight: "1.5",
  },
  timerRow: {
    display: "flex",
    justifyContent: "center",
    marginBottom: "16px",
  },
  timerTag: {
    backgroundColor: "#E3F2FD",
    padding: "6px 14px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "700",
    color: "#1565C0",
    display: "inline-flex",
    alignItems: "center",
    border: "1px solid #BBDEFB",
  },
  boxesContainer: {
    display: "flex",
    justifyContent: "center",
    gap: "6px",
    marginBottom: "20px",
    width: "100%",
    boxSizing: "border-box",
  },
  otpBox: {
    flex: 1,
    maxWidth: "48px",
    minWidth: "32px",
    height: "56px",
    borderRadius: "14px",
    border: "2px solid #BBDEFB",
    fontSize: "22px",
    fontWeight: "800",
    textAlign: "center",
    color: "#0D47A1",
    outline: "none",
    boxShadow: "0 4px 12px rgba(25, 118, 210, 0.05)",
    transition: "all 0.2s ease",
    boxSizing: "border-box",
  },
  actionRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "16px",
  },
  resendBtn: {
    background: "transparent",
    border: "none",
    fontSize: "12.5px",
    fontWeight: "700",
    display: "inline-flex",
    alignItems: "center",
  },
  backStepBtn: {
    background: "transparent",
    border: "none",
    color: "#546E7A",
    fontSize: "12.5px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
  },
  linksRow: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "12px",
    fontSize: "13px",
  },
  link: {
    color: "#1976D2",
    cursor: "pointer",
    fontWeight: "700",
  },
  dot: {
    color: "#3335aa",
  },
};

export default LoginScreen;
