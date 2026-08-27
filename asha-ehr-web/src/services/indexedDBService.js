/**
 * HTML5 IndexedDB Storage Service for ASHA EHR Companion
 * Standard: ANMOL, DHIS2, CommCare & OpenMRS Offline-First Architecture
 * Re-exports unified storage engine from indexedDBStorage.js
 */

import {
  initDB,
  saveOfflineRecord,
  getPendingRecords,
  getPendingCountsByCategory,
  deleteOfflineRecord,
  updateOfflineRecordStatus,
  getLastSyncTime,
  setLastSyncTime,
  getOfflineEntityRecords,
  normalizeEntityType,
  normalizeStoreName
} from "../utils/indexedDBStorage";

export const normalizeCollection = normalizeStoreName;

export const saveOffline = async (collection, recordData) => {
  return saveOfflineRecord({
    category: collection,
    endpoint: recordData.endpoint || `/api/${collection}`,
    payload: recordData.payload || recordData,
    title: recordData.title || `${collection} Record`,
    patientName: recordData.patientName || recordData.fullName || recordData.childName || "Patient",
    recordId: recordData.recordId || recordData.patientId || recordData.maternalId || recordData.childId || recordData.vaccinationId || recordData.visitId
  });
};

export const getPendingOfflineRecords = getPendingRecords;
export const getPendingCount = async () => {
  return getPendingCountsByCategory();
};

export const deleteOffline = deleteOfflineRecord;
export const clearSyncedRecords = async () => {
  const records = await getPendingRecords();
  for (const r of records) {
    if (r.status === "synced" || r.syncStatus === "Synced") {
      await deleteOfflineRecord(r.operation_id || r.localId);
    }
  }
};

export {
  initDB,
  saveOfflineRecord,
  getPendingRecords,
  getPendingCountsByCategory,
  deleteOfflineRecord,
  updateOfflineRecordStatus,
  getLastSyncTime,
  setLastSyncTime,
  getOfflineEntityRecords,
  normalizeEntityType
};
