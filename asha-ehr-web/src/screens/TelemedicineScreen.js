import React, { useState, useEffect, useMemo, useCallback } from "react";
import axios from "axios";
import AppLayout from "../components/ui/AppLayout";
import { API_BASE_URL } from "../config";

import HomeVisitsHeader from "../components/telemedicine/HomeVisitsHeader";
import HomeVisitsSummaryCards from "../components/telemedicine/HomeVisitsSummaryCards";
import FollowUpDueSection from "../components/telemedicine/FollowUpDueSection";
import HomeVisitHistoryTable from "../components/telemedicine/HomeVisitHistoryTable";
import HomeVisitModal from "../components/telemedicine/HomeVisitModal";
import ViewHomeVisitModal from "../components/telemedicine/ViewHomeVisitModal";
import ConfirmDeleteModal from "../components/telemedicine/ConfirmDeleteModal";
import ToastNotification from "../components/telemedicine/ToastNotification";
import {
  getTodayLocalDateStr,
  normalizeDateStr,
  classifyFollowUpStatus,
  isVisitToday,
} from "../utils/dateUtils";

const API = API_BASE_URL;

const TelemedicineScreen = () => {
  const workerId = localStorage.getItem("workerId") || "ASH-1001";

  // States
  const [loading, setLoading] = useState(true);
  const [patients, setPatients] = useState([]);
  const [homeVisits, setHomeVisits] = useState([]);
  const [stats, setStats] = useState({
    visitsToday: 0,
    upcomingFollowUps: 0,
    dueToday: 0,
    overdueFollowUps: 0,
  });

  // Filters State
  const [search, setSearch] = useState("");
  const [patientFilter, setPatientFilter] = useState("All");
  const [reasonFilter, setReasonFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [adherenceFilter, setAdherenceFilter] = useState("All");
  const [referralFilter, setReferralFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("All Dates");
  const [customDateStart, setCustomDateStart] = useState("");
  const [customDateEnd, setCustomDateEnd] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Modals
  const [recordModal, setRecordModal] = useState({ show: false, editVisit: null });
  const [viewModal, setViewModal] = useState({ show: false, visit: null });
  const [deleteConfirm, setDeleteConfirm] = useState({ show: false, id: null });

  // Toast
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: "", type: "success" });
    }, 4000);
  };

  // Load Registered Patients
  const loadPatients = useCallback(async () => {
    try {
      let res;
      try {
        res = await axios.get(`${API}/patients-list/${workerId}`);
      } catch (e) {
        res = await axios.get(`${API}/patients/${workerId}`);
      }
      const rawData = Array.isArray(res.data) ? res.data : (res.data?.patients || []);
      const validPatients = rawData.filter(
        (p) => (p.patientName || p.fullName || p.name) && (p.patientName || p.fullName || p.name).trim() !== ""
      );
      setPatients(validPatients);
    } catch (err) {
      console.error(err);
      showToast("Unable to load registered patients.", "error");
    }
  }, [workerId]);

  // Load / Fetch Home Visit Records from MongoDB
  const fetchHomeVisits = useCallback(async (isManualRefresh = false) => {
    setLoading(true);
    try {
      const currentWorkerId = localStorage.getItem("workerId") || "ASH-1001";
      const [visitsRes] = await Promise.all([
        axios.get(`${API}/home-visits/${currentWorkerId}`),
      ]);

      const visitsList = Array.isArray(visitsRes.data) ? visitsRes.data : [];
      setHomeVisits(visitsList);

      // Recalculate dashboard summary counts strictly from MongoDB records using local date
      let vt = 0, up = 0, dt = 0, od = 0;
      visitsList.forEach((v) => {
        if (isVisitToday(v.visitDate)) vt++;
        const st = classifyFollowUpStatus(v.nextFollowUpDate, v.followUpStatus);
        if (st === "Upcoming") up++;
        else if (st === "Due Today") dt++;
        else if (st === "Overdue") od++;
      });

      setStats({ visitsToday: vt, upcomingFollowUps: up, dueToday: dt, overdueFollowUps: od });

      if (isManualRefresh) {
        showToast("Home visit records refreshed successfully.", "success");
      }
    } catch (err) {
      console.error(err);
      if (isManualRefresh) {
        showToast("Unable to refresh home visit records. Please try again.", "error");
      } else {
        showToast("Unable to load home visit records.", "error");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPatients();
    fetchHomeVisits(false);
  }, [loadPatients, fetchHomeVisits]);

  // Delete Home Visit Record
  const handleDeleteConfirm = async () => {
    if (!deleteConfirm.id) return;
    try {
      await axios.delete(`${API}/home-visits/${deleteConfirm.id}`);
      showToast("Home visit record deleted successfully.", "success");
      setDeleteConfirm({ show: false, id: null });
      await fetchHomeVisits(false);
    } catch (err) {
      console.error(err);
      showToast("Unable to delete home visit.", "error");
    }
  };

  // Search & Filter Processing Logic
  const filteredVisits = useMemo(() => {
    const todayStr = getTodayLocalDateStr();

    return homeVisits.filter((v) => {
      // 1. Text Search
      const pName = (v.patientName || "").toLowerCase();
      const pId = (v.patientId || v.visitId || v._id || "").toLowerCase();
      const reason = (v.reasonForVisit || v.customReason || "").toLowerCase();
      const obs = (v.generalObservations || "").toLowerCase();
      const q = search.toLowerCase().trim();

      const matchesSearch =
        !q ||
        pName.includes(q) ||
        pId.includes(q) ||
        reason.includes(q) ||
        obs.includes(q);

      // 2. Patient Filter
      let matchesPatient = true;
      if (patientFilter !== "All") {
        matchesPatient = v.patientId === patientFilter;
      }

      // 3. Reason Filter
      let matchesReason = true;
      if (reasonFilter !== "All") {
        matchesReason = v.reasonForVisit === reasonFilter || v.customReason === reasonFilter;
      }

      // 4. Status Filter
      let matchesStatus = true;
      if (statusFilter !== "All") {
        const computedStatus = classifyFollowUpStatus(v.nextFollowUpDate, v.followUpStatus);
        if (statusFilter === "Scheduled") {
          matchesStatus = computedStatus === "Upcoming" || computedStatus === "Scheduled";
        } else {
          matchesStatus = computedStatus === statusFilter;
        }
      }

      // 5. Adherence Filter
      let matchesAdherence = true;
      if (adherenceFilter !== "All") {
        matchesAdherence = v.medicationAdherence === adherenceFilter;
      }

      // 6. Referral Filter
      let matchesReferral = true;
      if (referralFilter !== "All") {
        matchesReferral = v.referralStatus === referralFilter;
      }

      // 7. Date Filter
      let matchesDate = true;
      const vDate = normalizeDateStr(v.visitDate);

      if (dateFilter === "Today") {
        matchesDate = isVisitToday(vDate);
      } else if (dateFilter === "This Week") {
        if (vDate) {
          const vD = new Date(vDate);
          const tD = new Date(todayStr);
          const diffDays = (tD - vD) / (1000 * 3600 * 24);
          matchesDate = !isNaN(diffDays) && diffDays >= 0 && diffDays <= 7;
        } else {
          matchesDate = false;
        }
      } else if (dateFilter === "This Month") {
        matchesDate = !!vDate && vDate.substring(0, 7) === todayStr.substring(0, 7);
      } else if (dateFilter === "Custom Range") {
        if (customDateStart && vDate < customDateStart) matchesDate = false;
        if (customDateEnd && vDate > customDateEnd) matchesDate = false;
      }

      return (
        matchesSearch &&
        matchesPatient &&
        matchesReason &&
        matchesStatus &&
        matchesAdherence &&
        matchesReferral &&
        matchesDate
      );
    });
  }, [
    homeVisits,
    search,
    patientFilter,
    reasonFilter,
    statusFilter,
    adherenceFilter,
    referralFilter,
    dateFilter,
    customDateStart,
    customDateEnd,
  ]);

  // Pagination
  const rowsPerPage = 10;
  const totalPages = Math.ceil(filteredVisits.length / rowsPerPage) || 1;
  const safePage = Math.max(1, Math.min(currentPage, totalPages));

  const paginatedVisits = useMemo(() => {
    const start = (safePage - 1) * rowsPerPage;
    return filteredVisits.slice(start, start + rowsPerPage);
  }, [filteredVisits, safePage]);

  // Reset Filters
  const handleResetFilters = () => {
    setSearch("");
    setPatientFilter("All");
    setReasonFilter("All");
    setStatusFilter("All");
    setAdherenceFilter("All");
    setReferralFilter("All");
    setDateFilter("All Dates");
    setCustomDateStart("");
    setCustomDateEnd("");
    setCurrentPage(1);
  };

  return (
    <AppLayout>
      {/* Toast Notification */}
      <ToastNotification
        show={toast.show}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ show: false, message: "", type: "success" })}
      />

      {/* Main Header Banner */}
      <HomeVisitsHeader
        loading={loading}
        onRefresh={() => fetchHomeVisits(true)}
        onOpenRecordModal={() => setRecordModal({ show: true, editVisit: null })}
      />

      {/* Summary KPI Cards */}
      <HomeVisitsSummaryCards
        visitsToday={stats.visitsToday}
        upcomingFollowUps={stats.upcomingFollowUps}
        dueToday={stats.dueToday}
        overdueFollowUps={stats.overdueFollowUps}
        activeTab={statusFilter}
        onTabSelect={(filterId) => {
          if (filterId === "visitsToday") setDateFilter("Today");
          else if (filterId === "upcomingFollowUps") setStatusFilter("Scheduled");
          else if (filterId === "dueToday") setStatusFilter("Due Today");
          else if (filterId === "overdueFollowUps") setStatusFilter("Overdue");
        }}
      />

      {/* Follow-Up Care Tracker Section */}
      <FollowUpDueSection
        homeVisits={homeVisits}
        onRecordVisitForPatient={() => setRecordModal({ show: true, editVisit: null })}
      />

      {/* Home Visit History Table & Filters */}
      <HomeVisitHistoryTable
        homeVisits={homeVisits}
        patients={patients}
        search={search}
        setSearch={setSearch}
        patientFilter={patientFilter}
        setPatientFilter={setPatientFilter}
        reasonFilter={reasonFilter}
        setReasonFilter={setReasonFilter}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        adherenceFilter={adherenceFilter}
        setAdherenceFilter={setAdherenceFilter}
        referralFilter={referralFilter}
        setReferralFilter={setReferralFilter}
        dateFilter={dateFilter}
        setDateFilter={setDateFilter}
        customDateStart={customDateStart}
        setCustomDateStart={setCustomDateStart}
        customDateEnd={customDateEnd}
        setCustomDateEnd={setCustomDateEnd}
        currentPage={safePage}
        setCurrentPage={setCurrentPage}
        totalPages={totalPages}
        paginatedVisits={paginatedVisits}
        totalFilteredCount={filteredVisits.length}
        onViewClick={(visit) => setViewModal({ show: true, visit })}
        onEditClick={(visit) => setRecordModal({ show: true, editVisit: visit })}
        onDeleteClick={(id) => setDeleteConfirm({ show: true, id })}
        onResetFilters={handleResetFilters}
      />

      {/* Create / Edit Home Visit Modal */}
      <HomeVisitModal
        show={recordModal.show}
        editVisit={recordModal.editVisit}
        patients={patients}
        onClose={() => setRecordModal({ show: false, editVisit: null })}
        onSaveSuccess={() => fetchHomeVisits(false)}
        showToast={showToast}
      />

      {/* View Home Visit Modal */}
      <ViewHomeVisitModal
        show={viewModal.show}
        visit={viewModal.visit}
        onClose={() => setViewModal({ show: false, visit: null })}
      />

      {/* Confirm Delete Modal */}
      <ConfirmDeleteModal
        show={deleteConfirm.show}
        onClose={() => setDeleteConfirm({ show: false, id: null })}
        onConfirm={handleDeleteConfirm}
      />
    </AppLayout>
  );
};

export default TelemedicineScreen;