import React from "react";
import Card from "../ui/Card";
import Button from "../ui/Button";
import {
  FiClock,
  FiAlertTriangle,
  FiCalendar,
  FiCheckCircle,
  FiBell,
  FiArrowRight,
} from "react-icons/fi";

import { getNormalizedVaccinationStatus } from "../../utils/vaccinationUtils";

const VaccinationReminders = ({ vaccinations = [], onOpenEditModal }) => {
  // Due Today
  const dueTodayList = vaccinations.filter(
    (v) => getNormalizedVaccinationStatus(v) === "Due Today"
  );

  // Overdue / Missed
  const overdueList = vaccinations.filter(
    (v) => getNormalizedVaccinationStatus(v) === "Overdue"
  );

  // Upcoming
  const upcomingList = vaccinations.filter(
    (v) => getNormalizedVaccinationStatus(v) === "Upcoming"
  );

  return (
    <div style={styles.remindersGrid}>
      {/* Due Today Card */}
      <Card style={styles.reminderCard}>
        <div style={styles.cardHeader}>
          <div style={styles.titleGroup}>
            <div style={{ ...styles.iconBadge, backgroundColor: "#FFF3E0", color: "#FF9800" }}>
              <FiClock />
            </div>
            <div>
              <h3 style={styles.cardTitle}>Vaccines Due Today</h3>
              <p style={styles.cardSub}>Action required today for village children</p>
            </div>
          </div>
          <span style={{ ...styles.countBadge, backgroundColor: "#FFE0B2", color: "#E65100" }}>
            {dueTodayList.length}
          </span>
        </div>

        <div style={styles.listContainer}>
          {dueTodayList.length > 0 ? (
            dueTodayList.map((item) => (
              <div key={item._id || item.id} style={styles.listItem}>
                <div>
                  <div style={styles.childName}>
                    {item.childName || item.patientName} ({item.village})
                  </div>
                  <div style={styles.vaccineDetails}>
                    {item.vaccineName || item.vaccine} - {item.doseNumber || "Dose 1"}
                  </div>
                </div>
                <Button
                  variant="success"
                  size="sm"
                  icon={<FiCheckCircle />}
                  onClick={() => onOpenEditModal(item)}
                >
                  Mark Done
                </Button>
              </div>
            ))
          ) : (
            <div style={styles.emptyState}>
              <FiCheckCircle style={{ fontSize: "20px", color: "#4CAF50" }} />
              <span>No vaccination doses due today.</span>
            </div>
          )}
        </div>
      </Card>

      {/* Overdue / Missed Appointments Card */}
      <Card style={styles.reminderCard}>
        <div style={styles.cardHeader}>
          <div style={styles.titleGroup}>
            <div style={{ ...styles.iconBadge, backgroundColor: "#FFEBEE", color: "#F44336" }}>
              <FiAlertTriangle />
            </div>
            <div>
              <h3 style={styles.cardTitle}>Overdue & Missed Doses</h3>
              <p style={styles.cardSub}>High risk immunization dropout alerts</p>
            </div>
          </div>
          <span style={{ ...styles.countBadge, backgroundColor: "#FFCDD2", color: "#C62828" }}>
            {overdueList.length}
          </span>
        </div>

        <div style={styles.listContainer}>
          {overdueList.length > 0 ? (
            overdueList.map((item) => (
              <div key={item._id || item.id} style={styles.listItem}>
                <div>
                  <div style={styles.childName}>
                    {item.childName || item.patientName} ({item.village})
                  </div>
                  <div style={{ ...styles.vaccineDetails, color: "#C62828" }}>
                    {item.vaccineName || item.vaccine} • Due: {item.scheduledDate || item.dueDate}
                  </div>
                </div>
                <Button
                  variant="danger"
                  size="sm"
                  icon={<FiArrowRight />}
                  onClick={() => onOpenEditModal(item)}
                >
                  Update
                </Button>
              </div>
            ))
          ) : (
            <div style={styles.emptyState}>
              <FiCheckCircle style={{ fontSize: "20px", color: "#4CAF50" }} />
              <span>Zero overdue vaccination doses! Excellent coverage.</span>
            </div>
          )}
        </div>
      </Card>

      {/* Upcoming Vaccinations Card */}
      <Card style={styles.reminderCard}>
        <div style={styles.cardHeader}>
          <div style={styles.titleGroup}>
            <div style={{ ...styles.iconBadge, backgroundColor: "#E1F5FE", color: "#0288D1" }}>
              <FiCalendar />
            </div>
            <div>
              <h3 style={styles.cardTitle}>Upcoming Schedule</h3>
              <p style={styles.cardSub}>Scheduled doses for next session</p>
            </div>
          </div>
          <span style={{ ...styles.countBadge, backgroundColor: "#B3E5FC", color: "#01579B" }}>
            {upcomingList.length}
          </span>
        </div>

        <div style={styles.listContainer}>
          {upcomingList.length > 0 ? (
            upcomingList.slice(0, 4).map((item) => (
              <div key={item._id || item.id} style={styles.listItem}>
                <div>
                  <div style={styles.childName}>
                    {item.childName || item.patientName} ({item.village})
                  </div>
                  <div style={styles.vaccineDetails}>
                    {item.vaccineName || item.vaccine} • Due: {item.scheduledDate || item.dueDate}
                  </div>
                </div>
                <span style={styles.scheduledTag}>Scheduled</span>
              </div>
            ))
          ) : (
            <div style={styles.emptyState}>
              <FiBell style={{ fontSize: "20px", color: "#90A4AE" }} />
              <span>No upcoming vaccinations scheduled.</span>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

const styles = {
  remindersGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "16px",
    marginBottom: "24px",
  },
  reminderCard: {
    padding: "20px",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
    paddingBottom: "12px",
    borderBottom: "1px solid #ECEFF1",
  },
  titleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  iconBadge: {
    width: "38px",
    height: "38px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
  },
  cardTitle: {
    fontSize: "15px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: "0 0 2px 0",
  },
  cardSub: {
    fontSize: "11px",
    color: "#78909C",
    margin: 0,
  },
  countBadge: {
    padding: "4px 10px",
    borderRadius: "12px",
    fontSize: "13px",
    fontWeight: "800",
  },
  listContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    maxHeight: "220px",
    overflowY: "auto",
  },
  listItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 12px",
    borderRadius: "8px",
    backgroundColor: "#F8FAFC",
    border: "1px solid #ECEFF1",
  },
  childName: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#37474F",
  },
  vaccineDetails: {
    fontSize: "11px",
    color: "#546E7A",
    marginTop: "2px",
  },
  scheduledTag: {
    fontSize: "11px",
    fontWeight: "700",
    color: "#0288D1",
    backgroundColor: "#E1F5FE",
    padding: "2px 8px",
    borderRadius: "6px",
  },
  emptyState: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "20px",
    fontSize: "13px",
    color: "#78909C",
    fontWeight: "600",
  },
};

export default VaccinationReminders;
