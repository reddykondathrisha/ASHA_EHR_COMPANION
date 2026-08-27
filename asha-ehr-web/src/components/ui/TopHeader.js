import React, { useState, useEffect } from "react";
import { FiBell, FiClock, FiCheckCircle, FiMenu } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

const getAvatarUrl = (img) => {
  if (!img) return "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";
  if (img.startsWith("data:") || img.startsWith("http://") || img.startsWith("https://")) return img;
  const path = img.startsWith("/") ? img : `/${img}`;
  return `${API_BASE_URL}${path}`;
};

const TopHeader = ({ unreadNotifs = 0, onToggleNotifs, onToggleMobileMenu }) => {
  const navigate = useNavigate();
  const [workerName, setWorkerName] = useState(localStorage.getItem("fullName") || "ASHA Worker");
  const [workerId, setWorkerId] = useState(localStorage.getItem("workerId") || "");
  const [profileImage, setProfileImage] = useState(localStorage.getItem("profileImage") || "");

  const [timeStr, setTimeStr] = useState("");
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const handleProfileUpdate = async () => {
      setWorkerName(localStorage.getItem("fullName") || "ASHA Worker");
      setWorkerId(localStorage.getItem("workerId") || "");
      const targetWorkerId = localStorage.getItem("workerId") || "";
      const token = localStorage.getItem("token");
      if (targetWorkerId && navigator.onLine) {
        try {
          const axios = (await import("axios")).default;
          const authConfig = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
          const res = await axios.get(`${API_BASE_URL}/api/profile?worker_id=${targetWorkerId}`, authConfig);
          if (res.data && (res.data.profileImage || res.data.profilePhotoUrl)) {
            const url = res.data.profileImage || res.data.profilePhotoUrl;
            setProfileImage(url);
            localStorage.setItem("profileImage", url);
            return;
          }
        } catch (e) {
          // fallback to localStorage
        }
      }
      setProfileImage(localStorage.getItem("profileImage") || "");
    };

    handleProfileUpdate();
    window.addEventListener("profile-updated", handleProfileUpdate);
    window.addEventListener("realtime-sync", handleProfileUpdate);
    return () => {
      window.removeEventListener("profile-updated", handleProfileUpdate);
      window.removeEventListener("realtime-sync", handleProfileUpdate);
    };
  }, []);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const todayFormatted = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return (
    <div style={styles.headerBar} className="no-print">
      <div style={styles.leftSection}>
        {/* Hamburger Menu Icon for Mobile Drawer Toggle */}
        <button
          style={styles.hamburgerBtn}
          onClick={onToggleMobileMenu}
          title="Open Menu Drawer"
          className="mobile-hamburger-btn"
        >
          <FiMenu style={{ fontSize: 22, color: "#0D47A1" }} />
        </button>

        {!isMobile && (
          <span style={styles.statusBadge}>
            <FiCheckCircle style={{ marginRight: 4, color: "#2E7D32" }} />
            Online • Sub-Center
          </span>
        )}

        <div style={styles.greetingText}>
          <strong>{(typeof workerName === "string" ? workerName : "ASHA Worker").split(" ")[0] || "ASHA"}</strong> {!isMobile && `(${workerId || "ASH-1001"})`}
        </div>
      </div>

      <div style={styles.rightSection}>
        {!isMobile && (
          <div style={styles.clockTag}>
            <FiClock style={{ marginRight: 6, color: "#1976D2" }} />
            <span>{todayFormatted}</span>
            <strong style={{ marginLeft: 6, color: "#0D47A1" }}>{timeStr}</strong>
          </div>
        )}

        <button
          style={styles.iconBtn}
          onClick={onToggleNotifs}
          title="Notifications & Critical Health Alerts"
          className={unreadNotifs > 0 ? "bell-shake-icon" : ""}
        >
          <FiBell style={{ fontSize: 18 }} />
          {unreadNotifs > 0 && <span style={styles.badge}>{unreadNotifs}</span>}
        </button>

        <div
          style={styles.profileBox}
          onClick={() => navigate("/profile")}
          title="View ASHA Worker Profile"
        >
          <img
            src={getAvatarUrl(profileImage)}
            alt="User Avatar"
            style={styles.avatar}
          />
          {!isMobile && <span style={styles.profileName}>{(typeof workerName === "string" ? workerName : "ASHA Worker").split(" ")[0] || "ASHA"}</span>}
        </div>
      </div>
    </div>
  );
};

const styles = {
  headerBar: {
    height: "60px",
    backgroundColor: "#FFFFFF",
    borderBottom: "1px solid #ECEFF1",
    padding: "0 16px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    boxShadow: "0 2px 10px rgba(0,0,0,0.02)",
    position: "sticky",
    top: 0,
    zIndex: 999,
    boxSizing: "border-box",
  },
  hamburgerBtn: {
    width: "44px",
    height: "44px",
    borderRadius: "10px",
    border: "1px solid #E3F2FD",
    backgroundColor: "#F4F8FC",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    marginRight: "8px",
    flexShrink: 0,
  },
  leftSection: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  statusBadge: {
    backgroundColor: "#E8F5E9",
    color: "#1B5E20",
    padding: "4px 10px",
    borderRadius: "12px",
    fontSize: "12px",
    fontWeight: "700",
    display: "inline-flex",
    alignItems: "center",
    whiteSpace: "nowrap",
  },
  greetingText: {
    fontSize: "14px",
    color: "#37474F",
    whiteSpace: "nowrap",
  },
  rightSection: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  clockTag: {
    backgroundColor: "#FAFAFA",
    border: "1px solid #ECEFF1",
    padding: "6px 12px",
    borderRadius: "8px",
    fontSize: "12px",
    display: "flex",
    alignItems: "center",
    color: "#546E7A",
    whiteSpace: "nowrap",
  },
  iconBtn: {
    position: "relative",
    width: "44px",
    height: "44px",
    borderRadius: "10px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FFFFFF",
    color: "#37474F",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  badge: {
    position: "absolute",
    top: "4px",
    right: "4px",
    backgroundColor: "#D32F2F",
    color: "#FFFFFF",
    borderRadius: "10px",
    fontSize: "10px",
    fontWeight: "800",
    padding: "1px 5px",
  },
  profileBox: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    cursor: "pointer",
    padding: "4px 8px",
    borderRadius: "10px",
    backgroundColor: "#FAFAFA",
    border: "1px solid #ECEFF1",
    minHeight: "44px",
  },
  avatar: {
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    objectFit: "cover",
  },
  profileName: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#0D47A1",
  },
};

export default TopHeader;
