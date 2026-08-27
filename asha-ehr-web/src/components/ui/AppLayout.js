import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import Sidebar from "./Sidebar";
import TopHeader from "./TopHeader";
import NetworkBanner from "./NetworkBanner";
import NotificationCenterDrawer from "../notifications/NotificationCenterDrawer";

const AppLayout = ({ children }) => {
  const workerId = localStorage.getItem("workerId") || "ASH-1001";
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1200
  );

  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      setWindowWidth(w);
      if (w >= 768 && w <= 1024) {
        setIsCollapsed(true); // Auto-collapse on tablet
      } else if (w > 1024) {
        setIsCollapsed(false);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Fetch Notifications
  const fetchNotifications = useCallback(async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/notifications/${workerId}`);
      if (Array.isArray(res.data)) {
        setNotifications(res.data);
      }
    } catch (err) {
      console.error("Error fetching notifications:", err);
    }
  }, [workerId]);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // 30s polling
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  // Handlers for Drawer
  const handleMarkRead = async (id) => {
    try {
      await axios.put(`${API_BASE_URL}/notifications/${id}/read`);
      fetchNotifications();
    } catch (err) {
      console.error("Mark read error:", err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await axios.put(`${API_BASE_URL}/notifications/read-all/${workerId}`);
      fetchNotifications();
    } catch (err) {
      console.error("Mark all read error:", err);
    }
  };

  const handleDeleteNotif = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/notifications/${id}`);
      fetchNotifications();
    } catch (err) {
      console.error("Delete notification error:", err);
    }
  };

  const handleClearAll = async () => {
    try {
      await axios.delete(`${API_BASE_URL}/notifications/clear-all/${workerId}`);
      fetchNotifications();
    } catch (err) {
      console.error("Clear all error:", err);
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const getMarginLeft = () => {
    if (windowWidth < 768) return "0px";
    return isCollapsed ? "80px" : "260px";
  };

  return (
    <div style={styles.layoutRoot}>
      {/* Soft Ambient Medical Background Layers */}
      <div style={styles.bgGlowSpot1} />
      <div style={styles.bgGlowSpot2} />
      <div style={styles.bgGlowSpot3} />

      {/* Healthcare Medical Wave Pattern Overlay */}
      <svg style={styles.bgWaveOverlay} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320">
        <path
          fill="rgba(25, 118, 210, 0.03)"
          fillOpacity="1"
          d="M0,192L48,181.3C96,171,192,150,288,160C384,171,480,213,576,213.3C672,213,768,171,864,154.7C960,139,1056,149,1152,165.3C1248,181,1344,203,1392,213.3L1440,224L1440,0L1392,0C1344,0,1248,0,1152,0C1056,0,960,0,864,0C768,0,672,0,576,0C480,0,384,0,288,0C192,0,96,0,48,0L0,0Z"
        ></path>
      </svg>

      {/* Sidebar Navigation */}
      <Sidebar
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />

      {/* Main Area (TopHeader + Content) */}
      <div
        style={{
          ...styles.mainArea,
          marginLeft: getMarginLeft(),
        }}
      >
        <NetworkBanner />

        <TopHeader
          unreadNotifs={unreadCount}
          onToggleNotifs={() => setDrawerOpen(!drawerOpen)}
          onToggleMobileMenu={() => setIsMobileOpen(!isMobileOpen)}
        />

        <main
          style={{
            ...styles.contentContainer,
            padding: windowWidth < 768 ? "12px 12px 24px 12px" : "24px 28px 36px 28px",
          }}
        >
          {children}
        </main>

        {/* Global Notification Center Slide-in Drawer */}
        <NotificationCenterDrawer
          isOpen={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          notifications={notifications}
          onMarkRead={handleMarkRead}
          onMarkAllRead={handleMarkAllRead}
          onDelete={handleDeleteNotif}
          onClearAll={handleClearAll}
        />
      </div>
    </div>
  );
};

const styles = {
  layoutRoot: {
    minHeight: "100vh",
    width: "100%",
    backgroundColor: "#F4F8FC",
    background: "linear-gradient(135deg, #F4F8FC 0%, #EBF3FA 50%, #E3EDF7 100%)",
    display: "flex",
    position: "relative",
    overflowX: "hidden",
    boxSizing: "border-box",
  },
  bgGlowSpot1: {
    position: "fixed",
    top: "-100px",
    right: "-100px",
    width: "600px",
    height: "600px",
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(25, 118, 210, 0.08) 0%, rgba(255,255,255,0) 70%)",
    pointerEvents: "none",
    zIndex: 0,
  },
  bgGlowSpot2: {
    position: "fixed",
    bottom: "10%",
    left: "15%",
    width: "700px",
    height: "700px",
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(0, 172, 193, 0.06) 0%, rgba(255,255,255,0) 70%)",
    pointerEvents: "none",
    zIndex: 0,
  },
  bgGlowSpot3: {
    position: "fixed",
    top: "40%",
    right: "20%",
    width: "500px",
    height: "500px",
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(13, 71, 161, 0.05) 0%, rgba(255,255,255,0) 70%)",
    pointerEvents: "none",
    zIndex: 0,
  },
  bgWaveOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "auto",
    pointerEvents: "none",
    zIndex: 0,
  },
  mainArea: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    minHeight: "100vh",
    transition: "margin-left 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
    position: "relative",
    zIndex: 1,
    width: "100%",
    maxWidth: "100%",
    boxSizing: "border-box",
  },
  contentContainer: {
    flex: 1,
    maxWidth: "1440px",
    width: "100%",
    margin: "0 auto",
    boxSizing: "border-box",
  },
};

export default AppLayout;
