import axios from "axios";
import { API_BASE_URL } from "../config";
import {
  saveOfflineRecord,
  getPendingRecords,
  getPendingCountsByCategory,
  deleteOfflineRecord,
  clearSyncedOfflineRecords,
  updateOfflineRecordStatus,
  getLastSyncTime,
  setLastSyncTime,
  getOfflineEntityRecords,
} from "./indexedDBStorage";

const STORAGE_KEY = "asha_offline_queue_v1";

/**
 * Get Offline Queue synchronously for fallback UI components
 */
export const getOfflineQueue = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Error reading offline queue from localStorage:", err);
    return [];
  }
};

const updateLocalStorageQueue = (queue) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
    window.dispatchEvent(new Event("offline-queue-updated"));
  } catch (err) {
    console.error("Error saving to localStorage queue:", err);
  }
};

/**
 * Save Record - Online vs Offline Manager
 */
export const handleFormSave = async ({
  category = "patients",
  onlineEndpoint,
  payload,
  title = "Healthcare Record",
  patientName = "Patient",
  authHeaders = {},
  recordId = null,
}) => {
  const isOnline = navigator.onLine;

  if (isOnline) {
    try {
      const response = await axios.post(onlineEndpoint, payload, authHeaders);
      if (response.status === 200 || response.status === 201) {
        return {
          isOffline: false,
          syncStatus: "Synced",
          data: response.data,
          message: "Record saved successfully.",
        };
      }
    } catch (err) {
      console.warn("API request failed while online. Fallback to IndexedDB offline storage...", err);
    }
  }

  // Save to unified HTML5 IndexedDB Storage
  const offlineRecord = await saveOfflineRecord({
    category,
    endpoint: onlineEndpoint,
    payload,
    title,
    patientName: patientName || payload.patientName || payload.fullName || payload.childName || "Patient",
    recordId: recordId || payload.patientId || payload.maternalId || payload.childId || payload.vaccinationId || payload.visitId
  });

  // Dual-save to localStorage cache for synchronous UI components
  const queue = getOfflineQueue();
  queue.unshift(offlineRecord);
  updateLocalStorageQueue(queue);

  return {
    isOffline: true,
    syncStatus: "Pending",
    data: offlineRecord,
    message: "Saved locally. It will synchronize when connection is restored.",
  };
};

/**
 * Execute Batch Synchronization (Manual Trigger SYNC NOW)
 */
export const performManualBatchSync = async (onProgress = () => {}, isCancelled = () => false) => {
  if (!navigator.onLine) {
    throw new Error("No Internet Connection. Unable to synchronize records.");
  }

  const pendingRecords = await getPendingRecords();
  console.log(`[SYNC] Pending records: ${pendingRecords.length}`);

  if (pendingRecords.length === 0) {
    updateLocalStorageQueue([]);
    const nowTs = new Date().toISOString();
    await setLastSyncTime(nowTs);
    return {
      syncedCount: 0,
      failedCount: 0,
      categorySummary: { patients: 0, maternal: 0, child: 0, vaccination: 0, home_visits: 0 },
      lastSyncTime: nowTs,
    };
  }

  let syncedCount = 0;
  let failedCount = 0;

  try {
    const token = localStorage.getItem("token");
    const authHeaders = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

    const formattedRecords = pendingRecords.map((item) => ({
      operation_id: item.operation_id || item.localId,
      entity_type: item.entity_type || item.category || "PATIENT",
      operation: item.operation || "CREATE",
      record_id: item.record_id || item.patientId || item.localId,
      payload: item.payload || item,
    }));

    let batchSuccess = false;
    try {
      console.log("[SYNC] Attempting batch synchronization via /sync/batch...");
      const batchRes = await axios.post(`${API_BASE_URL}/sync/batch`, { records: formattedRecords }, authHeaders);
      if (batchRes.data && Array.isArray(batchRes.data.results)) {
        batchSuccess = true;
        for (let i = 0; i < batchRes.data.results.length; i++) {
          const resItem = batchRes.data.results[i];
          const rawItem = pendingRecords[i] || {};
          const opId = resItem.operation_id || rawItem.operation_id || rawItem.localId;
          console.log(`[SYNC] Processing: ${opId}`);
          console.log(`[SYNC] Entity: ${resItem.entity_type || rawItem.entity_type}`);
          console.log(`[SYNC] Record: ${resItem.record_id || rawItem.record_id}`);

          if (resItem.success) {
            console.log("[SYNC] Backend response: success");
            console.log("[SYNC] MongoDB persistence confirmed");
            syncedCount++;
            if (resItem.profilePhotoUrl !== undefined || rawItem.entity_type === "PROFILE_PHOTO") {
              const newPhoto = resItem.profilePhotoUrl || rawItem.payload?.profileImage || "";
              localStorage.setItem("profileImage", newPhoto);
              window.dispatchEvent(new CustomEvent("profile-updated", { detail: { profileImage: newPhoto } }));
            }
            await deleteOfflineRecord(opId);
            if (rawItem.operation_id && rawItem.operation_id !== opId) await deleteOfflineRecord(rawItem.operation_id);
            if (rawItem.localId && rawItem.localId !== opId) await deleteOfflineRecord(rawItem.localId);
            if (rawItem.record_id && rawItem.record_id !== opId) await deleteOfflineRecord(rawItem.record_id);
            console.log(`[SYNC] Removing queue item: ${opId}`);
          } else {
            console.error(`[SYNC] Backend response: failed - ${resItem.error}`);
            failedCount++;
            await updateOfflineRecordStatus(opId, "failed", resItem.error || "Sync failed on server");
          }
        }
      }
    } catch (batchErr) {
      console.warn("[SYNC] /sync/batch endpoint failed, falling back to individual endpoint POSTs...", batchErr);
    }

    if (!batchSuccess) {
      // Individual fallback processing
      for (let i = 0; i < pendingRecords.length; i++) {
        if (isCancelled()) break;
        const item = pendingRecords[i];
        const opId = item.operation_id || item.localId;
        const syncItemPayload = {
          operation_id: opId,
          entity_type: item.entity_type || item.category || "PATIENT",
          operation: item.operation || "CREATE",
          record_id: item.record_id || item.patientId || opId,
          payload: item.payload || item,
        };

        console.log(`[SYNC] Processing: ${opId}`);
        console.log(`[SYNC] Entity: ${syncItemPayload.entity_type}`);
        console.log(`[SYNC] Record: ${syncItemPayload.record_id}`);
        console.log("[SYNC] Sending to backend /sync...");

        onProgress(i + 1, pendingRecords.length, item);

        try {
          const res = await axios.post(`${API_BASE_URL}/sync`, syncItemPayload, authHeaders);

          if ((res.status === 200 || res.status === 201) && res.data && res.data.success) {
            console.log("[SYNC] Backend response: success");
            console.log("[SYNC] MongoDB persistence confirmed");
            syncedCount++;
            if (res.data.profilePhotoUrl !== undefined) {
              const newPhoto = res.data.profilePhotoUrl || "";
              localStorage.setItem("profileImage", newPhoto);
              window.dispatchEvent(new CustomEvent("profile-updated", { detail: { profileImage: newPhoto } }));
            }
            await deleteOfflineRecord(opId);
            if (item.operation_id && item.operation_id !== opId) await deleteOfflineRecord(item.operation_id);
            if (item.localId && item.localId !== opId) await deleteOfflineRecord(item.localId);
            if (item.record_id && item.record_id !== opId) await deleteOfflineRecord(item.record_id);
            console.log(`[SYNC] Removing queue item: ${opId}`);
          } else {
            const errMsg = res.data?.error || "Server validation failed";
            console.error(`[SYNC] Backend response: failed - ${errMsg}`);
            failedCount++;
            await updateOfflineRecordStatus(opId, "failed", errMsg);
          }
        } catch (err) {
          failedCount++;
          const errMsg = err.response?.data?.detail || err.message;
          console.error(`[SYNC] Backend response error: ${errMsg}`);
          await updateOfflineRecordStatus(opId, "failed", errMsg);
        }
      }
    }
  } catch (err) {
    console.error("[SYNC] Batch sync execution error:", err);
  }

  await clearSyncedOfflineRecords();
  const remainingRecords = await getPendingRecords();
  console.log(`[SYNC] Queue remaining: ${remainingRecords.length}`);
  updateLocalStorageQueue(remainingRecords);
  window.dispatchEvent(new Event("offline-queue-updated"));
  window.dispatchEvent(new CustomEvent("realtime-sync", { detail: { module: "general" } }));

  const finalSyncTimestamp = new Date().toISOString();
  if (syncedCount > 0) {
    await setLastSyncTime(finalSyncTimestamp);
  }

  const categorySummary = await getPendingCountsByCategory();

  return {
    syncedCount,
    failedCount,
    categorySummary,
    lastSyncTime: finalSyncTimestamp,
  };
};

export const syncAllPendingRecords = performManualBatchSync;

export {
  getPendingRecords,
  getPendingCountsByCategory,
  deleteOfflineRecord,
  updateOfflineRecordStatus,
  getLastSyncTime,
  setLastSyncTime,
  getOfflineEntityRecords,
};

