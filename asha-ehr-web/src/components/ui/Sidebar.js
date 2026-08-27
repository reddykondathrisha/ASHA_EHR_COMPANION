import React, { useState, useEffect } from "react";
import {
  FiHome,
  FiUsers,
  FiHeart,
  FiSmile,
  FiShield,
  FiCpu,
  FiCalendar,
  FiBarChart2,
  FiSettings,
  FiLogOut,
  FiChevronLeft,
  FiChevronRight,
  FiActivity,
  FiWifiOff,
  FiX,
} from "react-icons/fi";
import { useLocation, useNavigate } from "react-router-dom";
import ConfirmModal from "../reports/ConfirmModal";

const Sidebar = ({ isCollapsed, setIsCollapsed, isMobileOpen, setIsMobileOpen }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [isMobileScreen, setIsMobileScreen] = useState(
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobileScreen(mobile);
      if (mobile && isCollapsed) {
        setIsCollapsed(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isCollapsed, setIsCollapsed]);

  const navItems = [
    { label: "Dashboard", path: "/dashboard", icon: <FiHome /> },
    { label: "Patients", path: "/patients", icon: <FiUsers /> },
    { label: "Maternal Health", path: "/maternal", icon: <FiHeart /> },
    { label: "Child Health", path: "/children", icon: <FiSmile /> },
    { label: "Immunization", path: "/vaccination", icon: <FiShield /> },
    { label: "Home Visits & Follow-up", path: "/home-visits", icon: <FiCalendar /> },
    { label: "AI Health Risk", path: "/ai-health-prediction", icon: <FiCpu /> },
    { label: "Reports & PDF", path: "/reports", icon: <FiBarChart2 /> },
    { label: "Offline Sync", path: "/sync-status", icon: <FiWifiOff /> },
    { label: "Settings", path: "/settings", icon: <FiSettings /> },
  ];

  const handleLogoutConfirm = () => {
    localStorage.clear();
    navigate("/", { replace: true });
  };

  const getContainerStyle = () => {
    if (isMobileScreen) {
      return {
        ...styles.sidebarContainer,
        width: "280px",
        transform: isMobileOpen ? "translateX(0)" : "translateX(-100%)",
        boxShadow: isMobileOpen ? "0 0 30px rgba(0,0,0,0.25)" : "none",
        zIndex: 10001,
      };
    }
    return {
      ...styles.sidebarContainer,
      width: isCollapsed ? "80px" : "260px",
      transform: "translateX(0)",
      zIndex: 9999,
    };
  };

  return (
    <>
      {/* Mobile Drawer Overlay Backdrop */}
      {isMobileScreen && isMobileOpen && (
        <div
          style={styles.backdropOverlay}
          onClick={() => setIsMobileOpen && setIsMobileOpen(false)}
          className="no-print"
        />
      )}

      <div style={getContainerStyle()} className="no-print">
        {/* Branding Logo & Close Header */}
        <div style={styles.brandRow}>
          <div style={styles.logoBadge}>
            <FiActivity style={{ color: "#FFFFFF", fontSize: 20 }} />
          </div>
          {(!isCollapsed || isMobileScreen) && (
            <div style={styles.brandTextGroup}>
              <h2 style={styles.brandTitle}>ASHA EHR</h2>
              <span style={styles.brandSub}>Rural Health Companion</span>
            </div>
          )}

          {isMobileScreen ? (
            <button
              style={styles.closeDrawerBtn}
              onClick={() => setIsMobileOpen && setIsMobileOpen(false)}
              title="Close Navigation Drawer"
            >
              <FiX style={{ fontSize: 20 }} />
            </button>
          ) : (
            <button
              style={styles.collapseToggleBtn}
              onClick={() => setIsCollapsed(!isCollapsed)}
              title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            >
              {isCollapsed ? <FiChevronRight /> : <FiChevronLeft />}
            </button>
          )}
        </div>

        {/* Navigation Roster */}
        <nav style={styles.navGroup}>
          {navItems.map((item) => {
            const isActive =
              location.pathname === item.path ||
              (item.path === "/patients" && location.pathname.includes("patient")) ||
              (item.path === "/children" && location.pathname.includes("child")) ||
              (item.path === "/maternal" && location.pathname.includes("maternal")) ||
              (item.path === "/home-visits" && (location.pathname.includes("home-visits") || location.pathname.includes("telemedicine")));

            return (
              <div
                key={item.path}
                style={{
                  ...styles.navItem,
                  backgroundColor: isActive ? "#E3F2FD" : "transparent",
                  color: isActive ? "#1976D2" : "#546E7A",
                  fontWeight: isActive ? "700" : "600",
                  borderLeft: isActive ? "4px solid #1976D2" : "4px solid transparent",
                }}
                onClick={() => {
                  navigate(item.path);
                  if (setIsMobileOpen) setIsMobileOpen(false);
                }}
                title={item.label}
              >
                <span style={{ ...styles.navIcon, color: isActive ? "#1976D2" : "#78909C" }}>
                  {item.icon}
                </span>
                {(!isCollapsed || isMobileScreen) && (
                  <span style={styles.navLabel}>{item.label}</span>
                )}
              </div>
            );
          })}
        </nav>

        {/* Footer Logout */}
        <div style={styles.footerRow}>
          <div
            style={styles.logoutBtn}
            onClick={() => {
              if (setIsMobileOpen) setIsMobileOpen(false);
              setLogoutModalOpen(true);
            }}
            title="Log Out of EHR System"
          >
            <FiLogOut style={styles.logoutIcon} />
            {(!isCollapsed || isMobileScreen) && <span>Logout</span>}
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={logoutModalOpen}
        title="Confirm Session Logout"
        message="Are you sure you want to log out of your ASHA EHR session?"
        confirmText="Yes, Logout Now"
        onConfirm={handleLogoutConfirm}
        onClose={() => setLogoutModalOpen(false)}
      />
    </>
  );
};

const styles = {
  sidebarContainer: {
    backgroundColor: "#FFFFFF",
    height: "100vh",
    position: "fixed",
    top: 0,
    left: 0,
    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.05)",
    borderRight: "1px solid #ECEFF1",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    transition: "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), width 0.25s ease",
    boxSizing: "border-box",
  },
  backdropOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    backgroundColor: "rgba(10, 25, 41, 0.5)",
    backdropFilter: "blur(4px)",
    WebkitBackdropFilter: "blur(4px)",
    zIndex: 10000,
    transition: "opacity 0.25s ease",
  },
  brandRow: {
    padding: "20px 16px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    borderBottom: "1px solid #ECEFF1",
    position: "relative",
  },
  logoBadge: {
    width: "40px",
    height: "40px",
    borderRadius: "10px",
    backgroundColor: "#1976D2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  brandTextGroup: {
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    flex: 1,
  },
  brandTitle: {
    fontSize: "18px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: 0,
    whiteSpace: "nowrap",
  },
  brandSub: {
    fontSize: "11px",
    color: "#78909C",
    fontWeight: "600",
    whiteSpace: "nowrap",
  },
  collapseToggleBtn: {
    position: "absolute",
    right: "-12px",
    top: "26px",
    width: "24px",
    height: "24px",
    borderRadius: "50%",
    backgroundColor: "#FFFFFF",
    border: "1px solid #CFD8DC",
    color: "#1976D2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
    zIndex: 10,
  },
  closeDrawerBtn: {
    width: "36px",
    height: "36px",
    borderRadius: "8px",
    backgroundColor: "#F4F8FC",
    border: "none",
    color: "#546E7A",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    flexShrink: 0,
  },
  navGroup: {
    padding: "16px 8px",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    flex: 1,
    overflowY: "auto",
  },
  navItem: {
    padding: "12px 14px",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    gap: "14px",
    cursor: "pointer",
    fontSize: "14px",
    minHeight: "44px",
    transition: "all 0.15s ease",
  },
  navIcon: {
    fontSize: "20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  navLabel: {
    whiteSpace: "nowrap",
  },
  footerRow: {
    padding: "16px",
    borderTop: "1px solid #ECEFF1",
  },
  logoutBtn: {
    padding: "12px 14px",
    borderRadius: "8px",
    backgroundColor: "#FFEBEE",
    color: "#D32F2F",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    fontWeight: "700",
    fontSize: "14px",
    cursor: "pointer",
    minHeight: "44px",
  },
  logoutIcon: {
    fontSize: "18px",
    flexShrink: 0,
  },
};

export default Sidebar;
