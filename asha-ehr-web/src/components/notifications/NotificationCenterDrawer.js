import React, { useState, useMemo } from "react";
import Button from "../ui/Button";
import Input from "../ui/Input";
import {
  FiBell,
  FiX,
  FiCheckCircle,
  FiTrash2,
  FiSettings,
  FiSearch,
  FiHeart,
  FiSmile,
  FiShield,
  FiCpu,
  FiVideo,
  FiBarChart2,
  FiAlertTriangle,
  FiClock,
  FiMapPin,
  FiUser,
  FiArrowRight,
  FiCheckSquare,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const CATEGORY_MAP = {
  Vaccination: { icon: <FiShield />, color: "#1976D2", bg: "#E3F2FD" },
  Maternal: { icon: <FiHeart />, color: "#E91E63", bg: "#FCE4EC" },
  Emergency: { icon: <FiAlertTriangle />, color: "#F44336", bg: "#FFEBEE" },
  "Offline Sync": { icon: <FiClock />, color: "#FF9800", bg: "#FFF3E0" },
  Reports: { icon: <FiBarChart2 />, color: "#9C27B0", bg: "#F3E5F5" },
  "Child Health": { icon: <FiSmile />, color: "#4CAF50", bg: "#E8F5E9" },
  "AI Alerts": { icon: <FiCpu />, color: "#0D47A1", bg: "#E1F5FE" },
  Medicine: { icon: <FiCheckSquare />, color: "#009688", bg: "#E0F2F1" },
  Telemedicine: { icon: <FiVideo />, color: "#0288D1", bg: "#E0F7FA" },
};

const PRIORITY_MAP = {
  Critical: { color: "#D32F2F", bg: "#FFEBEE" },
  High: { color: "#E65100", bg: "#FFF3E0" },
  Medium: { color: "#0288D1", bg: "#E1F5FE" },
  Low: { color: "#546E7A", bg: "#ECEFF1" },
};

const NotificationCenterDrawer = ({
  isOpen,
  onClose,
  notifications = [],
  onMarkRead,
  onMarkAllRead,
  onDelete,
  onClearAll,
}) => {
  const navigate = useNavigate();

  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSettings, setShowSettings] = useState(false);

  // Category Preferences Toggles
  const [settings, setSettings] = useState({
    Vaccination: true,
    Maternal: true,
    Emergency: true,
    "Offline Sync": true,
    "AI Alerts": true,
    Telemedicine: true,
    Reports: true,
  });

  // Calculate Unread Count
  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  // Filter Logic
  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      // Category Settings Filter
      const cat = item.category || "Vaccination";
      if (settings[cat] === false) return false;

      // Smart Filter Tab
      if (activeCategory === "unread" && item.read) return false;
      if (activeCategory === "critical" && item.priority !== "Critical") return false;
      if (
        activeCategory !== "all" &&
        activeCategory !== "unread" &&
        activeCategory !== "critical"
      ) {
        if (cat.toLowerCase() !== activeCategory.toLowerCase()) return false;
      }

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const title = (item.title || "").toLowerCase();
        const message = (item.message || "").toLowerCase();
        const village = (item.village || "").toLowerCase();
        const patient = (item.patientName || "").toLowerCase();

        return (
          title.includes(q) ||
          message.includes(q) ||
          village.includes(q) ||
          patient.includes(q)
        );
      }

      return true;
    });
  }, [notifications, activeCategory, searchQuery, settings]);

  if (!isOpen) return null;

  return (
    <div style={styles.backdrop} onClick={onClose}>
      <div
        style={styles.drawerContainer}
        onClick={(e) => e.stopPropagation()}
        className="glassmorphism-drawer"
      >
        {/* Header Bar */}
        <div style={styles.headerBar}>
          <div style={styles.headerTitleGroup}>
            <div style={styles.bellBadge}>
              <FiBell style={{ fontSize: "20px", color: "#FFFFFF" }} />
              {unreadCount > 0 && <span style={styles.unreadPulse} />}
            </div>
            <div>
              <div style={styles.headerRow}>
                <h2 style={styles.headerTitle}>Notifications</h2>
                <span style={styles.countBadge}>{unreadCount} Unread</span>
              </div>
              <span style={styles.updatedText}>
                Updated live • {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
          </div>

          <div style={styles.headerActions}>
            <button
              style={styles.iconBtn}
              onClick={() => setShowSettings(!showSettings)}
              title="Notification Settings"
            >
              <FiSettings />
            </button>
            <button style={styles.iconBtn} onClick={onClose} title="Close Drawer">
              <FiX />
            </button>
          </div>
        </div>

        {/* Action Controls Bar */}
        <div style={styles.actionControlsBar}>
          <button style={styles.textBtn} onClick={onMarkAllRead}>
            <FiCheckSquare style={{ marginRight: "4px" }} /> Mark All Read
          </button>
          <button style={{ ...styles.textBtn, color: "#F44336" }} onClick={onClearAll}>
            <FiTrash2 style={{ marginRight: "4px" }} /> Clear All
          </button>
        </div>

        {/* Settings Toggle View */}
        {showSettings ? (
          <div style={styles.settingsPanel}>
            <h3 style={styles.settingsTitle}>Notification Category Preferences</h3>
            <p style={styles.settingsSub}>Choose which alerts appear in your notification feed:</p>
            <div style={styles.settingsList}>
              {Object.keys(settings).map((cat) => (
                <label key={cat} style={styles.settingItem}>
                  <span>{cat} Alerts</span>
                  <input
                    type="checkbox"
                    checked={settings[cat]}
                    onChange={(e) =>
                      setSettings({ ...settings, [cat]: e.target.checked })
                    }
                    style={styles.checkbox}
                  />
                </label>
              ))}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowSettings(false)}
              style={{ marginTop: "14px", width: "100%" }}
            >
              Done Settings
            </Button>
          </div>
        ) : (
          <>
            {/* Search Box */}
            <div style={styles.searchContainer}>
              <Input
                placeholder="Search alerts, patient, village..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                icon={<FiSearch />}
              />
            </div>

            {/* Smart Filter Pills */}
            <div style={styles.filterPillsRow}>
              {[
                { id: "all", label: "All" },
                { id: "unread", label: "Unread" },
                { id: "critical", label: "Critical" },
                { id: "vaccination", label: "Vaccination" },
                { id: "maternal", label: "Maternal" },
                { id: "child health", label: "Child" },
                { id: "ai alerts", label: "AI Alerts" },
                { id: "emergency", label: "Emergency" },
                { id: "offline sync", label: "Sync" },
              ].map((pill) => (
                <button
                  key={pill.id}
                  style={{
                    ...styles.pillBtn,
                    backgroundColor: activeCategory === pill.id ? "#1976D2" : "#ECEFF1",
                    color: activeCategory === pill.id ? "#FFFFFF" : "#37474F",
                  }}
                  onClick={() => setActiveCategory(pill.id)}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            {/* Notifications Feed */}
            <div style={styles.feedContainer}>
              {filteredNotifications.length > 0 ? (
                filteredNotifications.map((item) => {
                  const catStyle = CATEGORY_MAP[item.category] || CATEGORY_MAP.Vaccination;
                  const prioStyle = PRIORITY_MAP[item.priority] || PRIORITY_MAP.Medium;

                  return (
                    <div
                      key={item._id || item.id}
                      style={{
                        ...styles.notifCard,
                        backgroundColor: item.read ? "#FFFFFF" : "#F4F8FC",
                        borderLeft: `4px solid ${catStyle.color}`,
                      }}
                    >
                      <div style={styles.cardHeaderRow}>
                        <div style={styles.categoryBadge}>
                          <span
                            style={{
                              ...styles.categoryIcon,
                              backgroundColor: catStyle.bg,
                              color: catStyle.color,
                            }}
                          >
                            {catStyle.icon}
                          </span>
                          <span style={{ ...styles.categoryName, color: catStyle.color }}>
                            {item.category || "Healthcare"}
                          </span>
                        </div>

                        <div style={styles.cardMetaRight}>
                          <span
                            style={{
                              ...styles.prioBadge,
                              backgroundColor: prioStyle.bg,
                              color: prioStyle.color,
                            }}
                          >
                            {item.priority || "Medium"}
                          </span>
                          {!item.read && <span style={styles.unreadDot} title="Unread Alert" />}
                        </div>
                      </div>

                      <h4 style={styles.cardTitle}>{item.title}</h4>
                      <p style={styles.cardMessage}>{item.message}</p>

                      <div style={styles.cardDetailsRow}>
                        {item.village && (
                          <span style={styles.detailTag}>
                            <FiMapPin style={{ marginRight: "3px" }} /> {item.village}
                          </span>
                        )}
                        {item.patientName && (
                          <span style={styles.detailTag}>
                            <FiUser style={{ marginRight: "3px" }} /> {item.patientName}
                          </span>
                        )}
                      </div>

                      <div style={styles.cardFooter}>
                        <span style={styles.timestamp}>
                          {item.createdAt ? new Date(item.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Just Now"}
                        </span>

                        <div style={styles.cardActions}>
                          {!item.read && (
                            <button
                              style={styles.cardActionBtn}
                              onClick={() => onMarkRead(item._id || item.id)}
                              title="Mark Read"
                            >
                              <FiCheckCircle />
                            </button>
                          )}
                          <button
                            style={{ ...styles.cardActionBtn, color: "#F44336" }}
                            onClick={() => onDelete(item._id || item.id)}
                            title="Delete Alert"
                          >
                            <FiTrash2 />
                          </button>

                          {item.targetRoute && (
                            <Button
                              variant="outline"
                              size="sm"
                              icon={<FiArrowRight />}
                              onClick={() => {
                                onClose();
                                navigate(item.targetRoute);
                              }}
                              style={{ padding: "3px 8px", fontSize: "11px" }}
                            >
                              View
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                /* Healthcare Empty State */
                <div style={styles.emptyStateContainer}>
                  <div style={styles.emptyIconBadge}>
                    <FiCheckCircle style={{ fontSize: "36px", color: "#4CAF50" }} />
                  </div>
                  <h3 style={styles.emptyTitle}>You're all caught up!</h3>
                  <p style={styles.emptySub}>No new healthcare notification alerts for your sub-center area.</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const styles = {
  backdrop: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(13, 71, 161, 0.25)",
    backdropFilter: "blur(4px)",
    zIndex: 9999,
    display: "flex",
    justifyContent: "flex-end",
  },
  drawerContainer: {
    width: "440px",
    maxWidth: "100vw",
    height: "100vh",
    backgroundColor: "#FFFFFF",
    boxShadow: "-8px 0 30px rgba(0, 0, 0, 0.12)",
    display: "flex",
    flexDirection: "column",
    animation: "slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
    borderLeft: "1px solid #ECEFF1",
  },
  headerBar: {
    padding: "20px 20px 16px 20px",
    backgroundColor: "#FFFFFF",
    borderBottom: "1px solid #ECEFF1",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  bellBadge: {
    position: "relative",
    width: "42px",
    height: "42px",
    borderRadius: "12px",
    backgroundColor: "#1976D2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(25, 118, 210, 0.3)",
  },
  unreadPulse: {
    position: "absolute",
    top: "-2px",
    right: "-2px",
    width: "10px",
    height: "10px",
    borderRadius: "50%",
    backgroundColor: "#F44336",
    border: "2px solid #FFFFFF",
  },
  headerRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  headerTitle: {
    fontSize: "18px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: 0,
  },
  countBadge: {
    fontSize: "11px",
    fontWeight: "800",
    backgroundColor: "#E3F2FD",
    color: "#1976D2",
    padding: "2px 8px",
    borderRadius: "10px",
  },
  updatedText: {
    fontSize: "11px",
    color: "#78909C",
  },
  headerActions: {
    display: "flex",
    gap: "6px",
  },
  iconBtn: {
    background: "none",
    border: "none",
    fontSize: "18px",
    color: "#546E7A",
    cursor: "pointer",
    padding: "6px",
    borderRadius: "8px",
  },
  actionControlsBar: {
    display: "flex",
    justifyContent: "space-between",
    padding: "8px 20px",
    backgroundColor: "#F4F8FC",
    borderBottom: "1px solid #ECEFF1",
  },
  textBtn: {
    background: "none",
    border: "none",
    fontSize: "12px",
    fontWeight: "700",
    color: "#1976D2",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  searchContainer: {
    padding: "12px 20px 6px 20px",
  },
  filterPillsRow: {
    display: "flex",
    gap: "6px",
    padding: "0 20px 10px 20px",
    overflowX: "auto",
    scrollbarWidth: "none",
  },
  pillBtn: {
    border: "none",
    borderRadius: "14px",
    padding: "4px 12px",
    fontSize: "11.5px",
    fontWeight: "700",
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  feedContainer: {
    flex: 1,
    padding: "10px 20px 20px 20px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  notifCard: {
    borderRadius: "12px",
    padding: "14px 16px",
    border: "1px solid #ECEFF1",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.03)",
  },
  cardHeaderRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "6px",
  },
  categoryBadge: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  categoryIcon: {
    width: "24px",
    height: "24px",
    borderRadius: "6px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "13px",
  },
  categoryName: {
    fontSize: "11px",
    fontWeight: "800",
    textTransform: "uppercase",
  },
  cardMetaRight: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  prioBadge: {
    fontSize: "10px",
    fontWeight: "800",
    padding: "2px 6px",
    borderRadius: "6px",
  },
  unreadDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    backgroundColor: "#1976D2",
  },
  cardTitle: {
    margin: "0 0 4px 0",
    fontSize: "14px",
    fontWeight: "800",
    color: "#0D47A1",
  },
  cardMessage: {
    margin: "0 0 8px 0",
    fontSize: "12.5px",
    color: "#455A64",
    lineHeight: "1.4",
  },
  cardDetailsRow: {
    display: "flex",
    gap: "10px",
    marginBottom: "8px",
  },
  detailTag: {
    fontSize: "11px",
    fontWeight: "600",
    color: "#546E7A",
    backgroundColor: "#ECEFF1",
    padding: "2px 6px",
    borderRadius: "4px",
    display: "inline-flex",
    alignItems: "center",
  },
  cardFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: "6px",
    borderTop: "1px dashed #CFD8DC",
  },
  timestamp: {
    fontSize: "10.5px",
    color: "#90A4AE",
    fontWeight: "600",
  },
  cardActions: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  cardActionBtn: {
    background: "none",
    border: "none",
    fontSize: "14px",
    color: "#78909C",
    cursor: "pointer",
    padding: "4px",
  },
  emptyStateContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "60px 20px",
    textAlign: "center",
  },
  emptyIconBadge: {
    width: "64px",
    height: "64px",
    borderRadius: "50%",
    backgroundColor: "#E8F5E9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "14px",
  },
  emptyTitle: {
    fontSize: "16px",
    fontWeight: "800",
    color: "#2E7D32",
    margin: "0 0 4px 0",
  },
  emptySub: {
    fontSize: "12.5px",
    color: "#78909C",
    margin: 0,
  },
  settingsPanel: {
    padding: "20px",
  },
  settingsTitle: {
    fontSize: "15px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: "0 0 4px 0",
  },
  settingsSub: {
    fontSize: "12px",
    color: "#78909C",
    margin: "0 0 16px 0",
  },
  settingsList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  settingItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: "13px",
    fontWeight: "700",
    color: "#37474F",
    padding: "10px",
    backgroundColor: "#F4F8FC",
    borderRadius: "8px",
  },
  checkbox: {
    accentColor: "#1976D2",
    width: "16px",
    height: "16px",
    cursor: "pointer",
  },
};

export default NotificationCenterDrawer;
