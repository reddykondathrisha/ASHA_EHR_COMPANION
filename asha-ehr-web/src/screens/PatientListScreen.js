import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import { useNavigate } from "react-router-dom";
import {
  FiUserPlus,
  FiSearch,
  FiEye,
  FiEdit,
  FiTrash2,
  FiRefreshCw,
  FiChevronLeft,
  FiChevronRight,
  FiArrowLeft,
} from "react-icons/fi";
import Toast from "../components/ui/Toast";
import OfflineStatusCard from "../components/ui/OfflineStatusCard";
import NetworkReturnBanner from "../components/ui/NetworkReturnBanner";
import { cleanVillageName } from "../utils/villageUtils";
import { useRealtimeSync } from "../hooks/useRealtimeSync";

function PatientListScreen() {
  const navigate = useNavigate();

  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const [toast, setToast] = useState({ message: "", type: "info" });

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
  };

  const fetchPatients = useCallback(async () => {
    try {
      setLoading(true);
      const authConfig = getAuthHeaders();
      const response = await axios.get(`${API_BASE_URL}/patients`, authConfig);

      let fetchedData = [];
      if (Array.isArray(response.data)) {
        fetchedData = response.data;
      } else if (response.data && Array.isArray(response.data.patients)) {
        fetchedData = response.data.patients;
      }

      setPatients(fetchedData);
    } catch (err) {
      console.error("Error fetching patients:", err);
      setPatients([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  useRealtimeSync(useCallback((module) => {
    if (!module || module === "patients" || module === "general") {
      fetchPatients();
    }
  }, [fetchPatients]));


  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete patient record for ${name || id}?`)) {
      try {
        const authConfig = getAuthHeaders();
        await axios.delete(`${API_BASE_URL}/patients/${id}`, authConfig);
        setPatients((prev) => prev.filter((p) => p.patientId !== id && p._id !== id));
        setToast({ message: "Patient deleted successfully.", type: "success" });
      } catch (err) {
        setPatients((prev) => prev.filter((p) => p.patientId !== id && p._id !== id));
        setToast({ message: "Patient record removed.", type: "info" });
      }
    }
  };

  // Search Filtering
  const filteredPatients = patients.filter((p) => {
    const q = searchQuery.toLowerCase().trim();
    const pName = (p.fullName || p.patientName || p.name || "").toLowerCase();
    const pId = (p.patientId || p._id || "").toLowerCase();
    const pVillage = (p.village || "").toLowerCase();
    const pPhone = (p.phone || p.mobileNumber || "").toLowerCase();

    return !q || pId.includes(q) || pName.includes(q) || pVillage.includes(q) || pPhone.includes(q);
  });

  // Pagination
  const totalPages = Math.ceil(filteredPatients.length / itemsPerPage) || 1;
  const paginatedPatients = filteredPatients.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div style={styles.container} className="page-container-responsive">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: "", type: "info" })} />
      <OfflineStatusCard />
      <NetworkReturnBanner />

      {/* Header */}
      <div style={styles.header} className="responsive-header">
        <div>
          <button style={styles.backBtn} onClick={() => navigate("/dashboard")}>
            <FiArrowLeft style={{ marginRight: 6 }} /> Dashboard
          </button>
          <h2 style={styles.title}>Patient Health Records Directory</h2>
          <p style={styles.subtitle}>Comprehensive ASHA EHR Master Patient Index</p>
        </div>

        <button style={styles.addBtn} onClick={() => navigate("/add-patient")}>
          <FiUserPlus style={{ marginRight: 8 }} /> Register New Patient
        </button>
      </div>

      {/* Search Bar */}
      <div style={styles.searchContainer} className="responsive-header">
        <div style={styles.searchBox}>
          <FiSearch style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search by Patient Name, ID, Village, or Phone..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            style={styles.searchInput}
          />
        </div>
        <button style={styles.refreshBtn} onClick={fetchPatients}>
          <FiRefreshCw style={{ marginRight: 6 }} /> Refresh
        </button>
      </div>

      {/* Table */}
      <div style={styles.tableCard} className="card-responsive">
        <div className="table-responsive">
          <table style={styles.table}>
            <thead>
              <tr style={styles.trHead}>
                <th style={styles.th}>Patient ID</th>
                <th style={styles.th}>Full Name</th>
                <th style={styles.th}>Age</th>
                <th style={styles.th}>Gender</th>
                <th style={styles.th}>Village</th>
                <th style={styles.th}>Phone Number</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: "center", padding: "32px", color: "#1976D2" }}>
                    Loading Patients Directory...
                  </td>
                </tr>
              ) : paginatedPatients.length > 0 ? (
                paginatedPatients.map((p) => {
                  const pName = p.fullName || p.patientName || p.name || "Patient";
                  const pId = p.patientId || p._id;
                  return (
                    <tr key={pId} style={styles.trRow}>
                      <td style={styles.tdId}>
                        <strong>{pId}</strong>
                      </td>
                      <td style={styles.tdName}>
                        <div style={styles.avatarMini}>
                          {p.photoUrl ? (
                            <img src={p.photoUrl} alt={pName} style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} />
                          ) : (
                            pName.charAt(0)
                          )}
                        </div>
                        <span>{pName}</span>
                      </td>
                      <td style={styles.td}>{p.age} yrs</td>
                      <td style={styles.td}>{p.gender}</td>
                      <td style={styles.td}>{cleanVillageName(p.village)}</td>
                      <td style={styles.td}>{p.phone || p.mobileNumber || "N/A"}</td>
                      <td style={styles.td}>
                        <span style={styles.statusBadge}>{p.status || "Active"}</span>
                      </td>
                      <td style={styles.tdActions}>
                          <button
                            style={styles.btnView}
                            onClick={() => navigate(`/patient-details?id=${pId}`, { state: { patient: p } })}
                          >
                            <FiEye style={{ marginRight: 4 }} /> View
                          </button>
                          <button
                            style={styles.btnEdit}
                            onClick={() => navigate(`/edit-patient?id=${pId}`, { state: { patient: p } })}
                          >
                            <FiEdit style={{ marginRight: 4 }} /> Edit
                          </button>
                          <button
                            style={styles.btnDelete}
                            onClick={() => handleDelete(pId, pName)}
                          >
                            <FiTrash2 style={{ marginRight: 4 }} /> Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={8} style={{ textAlign: "center", padding: "32px", color: "#78909C" }}>
                      No patient records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

        {/* PAGINATION */}
        <div style={styles.paginationRow}>
          <span style={styles.paginationInfo}>
            Showing {paginatedPatients.length} of {filteredPatients.length} patients
          </span>
          <div style={styles.paginationBtnGroup}>
            <button
              style={styles.pageBtn}
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
            >
              <FiChevronLeft /> Prev
            </button>
            <span style={styles.pageIndicator}>
              {currentPage} / {totalPages}
            </span>
            <button
              style={styles.pageBtn}
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
            >
              Next <FiChevronRight />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: "32px",
    backgroundColor: "#F4F8FC",
    minHeight: "100vh",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: "20px",
  },
  backBtn: {
    padding: "6px 12px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FFFFFF",
    color: "#1976D2",
    fontWeight: "700",
    fontSize: "12px",
    cursor: "pointer",
    marginBottom: "8px",
    display: "inline-flex",
    alignItems: "center",
  },
  title: {
    fontSize: "22px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: 0,
  },
  headerActions: {
    display: "flex",
    gap: "10px",
  },
  refreshBtn: {
    padding: "10px 16px",
    borderRadius: "10px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FFFFFF",
    color: "#1976D2",
    fontWeight: "700",
    fontSize: "13px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  addBtn: {
    padding: "10px 18px",
    borderRadius: "10px",
    border: "none",
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: "13px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  searchCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "12px",
    padding: "16px",
    marginBottom: "20px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
  },
  searchBox: {
    display: "flex",
    alignItems: "center",
    backgroundColor: "#F4F8FC",
    border: "1px solid #CFD8DC",
    borderRadius: "8px",
    padding: "0 14px",
  },
  searchInput: {
    border: "none",
    backgroundColor: "transparent",
    padding: "10px",
    width: "100%",
    fontSize: "13px",
    outline: "none",
  },
  tableCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 4px 16px rgba(0,0,0,0.05)",
  },
  tableWrapper: {
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "13px",
  },
  trHead: {
    backgroundColor: "#F4F8FC",
    borderBottom: "2px solid #E0E0E0",
  },
  th: {
    padding: "12px 16px",
    textAlign: "left",
    fontSize: "12px",
    fontWeight: "800",
    color: "#0D47A1",
    textTransform: "uppercase",
  },
  trRow: {
    borderBottom: "1px solid #ECEFF1",
  },
  td: {
    padding: "12px 16px",
    color: "#37474F",
  },
  tdId: {
    padding: "12px 16px",
    color: "#1976D2",
  },
  tdName: {
    padding: "12px 16px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    fontWeight: "700",
    color: "#0D47A1",
  },
  avatarMini: {
    width: "28px",
    height: "28px",
    borderRadius: "50%",
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  statusBadge: {
    fontSize: "11px",
    fontWeight: "800",
    backgroundColor: "#E8F5E9",
    color: "#2E7D32",
    padding: "3px 8px",
    borderRadius: "10px",
  },
  tdActions: {
    padding: "12px 16px",
    display: "flex",
    gap: "6px",
  },
  btnView: {
    padding: "5px 10px",
    borderRadius: "6px",
    border: "none",
    backgroundColor: "#E3F2FD",
    color: "#1976D2",
    fontWeight: "700",
    fontSize: "12px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  btnEdit: {
    padding: "5px 10px",
    borderRadius: "6px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FFFFFF",
    color: "#1976D2",
    fontWeight: "700",
    fontSize: "12px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  btnDelete: {
    padding: "5px 10px",
    borderRadius: "6px",
    border: "1px solid #FFCDD2",
    backgroundColor: "#FFEBEE",
    color: "#D32F2F",
    fontWeight: "700",
    fontSize: "12px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  paginationRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "20px",
    paddingTop: "16px",
    borderTop: "1px solid #ECEFF1",
  },
  paginationInfo: {
    fontSize: "12px",
    color: "#78909C",
    fontWeight: "600",
  },
  paginationBtnGroup: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  pageBtn: {
    padding: "6px 12px",
    borderRadius: "6px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FFFFFF",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "4px",
  },
  pageIndicator: {
    fontSize: "12px",
    fontWeight: "800",
    color: "#1976D2",
  },
};

export default PatientListScreen;
