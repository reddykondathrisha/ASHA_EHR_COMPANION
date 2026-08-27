package com.example.ashaehrcompanion.data.local

import android.content.Context
import com.example.ashaehrcompanion.data.model.*
import com.example.ashaehrcompanion.data.repository.AshaRepository
import com.google.gson.Gson
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.withContext

class SyncManager(
    private val context: Context,
    private val store: LocalSyncStore = LocalSyncStore(context)
) {
    private val gson = Gson()

    private val _pendingList = MutableStateFlow<List<PendingSyncRecord>>(emptyList())
    val pendingList: StateFlow<List<PendingSyncRecord>> = _pendingList.asStateFlow()

    private val _syncHistory = MutableStateFlow<List<SyncEvent>>(emptyList())
    val syncHistory: StateFlow<List<SyncEvent>> = _syncHistory.asStateFlow()

    private val _isSyncing = MutableStateFlow(false)
    val isSyncing: StateFlow<Boolean> = _isSyncing.asStateFlow()

    init {
        refreshFromStore()
    }

    fun refreshFromStore() {
        _pendingList.value = store.getPendingRecords()
        _syncHistory.value = store.getSyncHistory()
    }

    fun saveOfflineHomeVisit(req: HomeVisitRequest): PendingSyncRecord {
        val json = gson.toJson(req)
        val rec = PendingSyncRecord(
            entity_type = "HOME_VISIT",
            operation = "CREATE",
            record_id = req.visitId ?: req.consultationId ?: "HV-${System.currentTimeMillis()}",
            patientName = req.patientName ?: "Patient",
            patientId = req.patientId ?: "PAT",
            payloadJson = json
        )
        store.savePendingRecord(rec)
        refreshFromStore()
        return rec
    }

    fun saveOfflinePatient(patient: Patient): PendingSyncRecord {
        val json = gson.toJson(patient)
        val rec = PendingSyncRecord(
            entity_type = "PATIENT",
            operation = "CREATE",
            record_id = patient.patientId ?: patient.id ?: "PAT-${System.currentTimeMillis()}",
            patientName = patient.getDisplayName(),
            patientId = patient.patientId,
            payloadJson = json
        )
        store.savePendingRecord(rec)
        refreshFromStore()
        return rec
    }

    fun saveOfflineChild(child: ChildRecord): PendingSyncRecord {
        val json = gson.toJson(child)
        val rec = PendingSyncRecord(
            entity_type = "CHILD_HEALTH",
            operation = "CREATE",
            record_id = child.childId ?: child.id ?: "CHD-${System.currentTimeMillis()}",
            patientName = child.getDisplayName(),
            patientId = child.getDisplayId(),
            payloadJson = json
        )
        store.savePendingRecord(rec)
        refreshFromStore()
        return rec
    }

    fun saveOfflineVaccination(vax: VaccinationRecord): PendingSyncRecord {
        val json = gson.toJson(vax)
        val rec = PendingSyncRecord(
            entity_type = "IMMUNIZATION",
            operation = "CREATE",
            record_id = vax.vaccinationId ?: vax.id ?: "VAC-${System.currentTimeMillis()}",
            patientName = vax.getDisplayName(),
            patientId = vax.getDisplayChildId(),
            payloadJson = json
        )
        store.savePendingRecord(rec)
        refreshFromStore()
        return rec
    }

    fun saveOfflineVaccinationUpdate(vaccinationId: String, patientName: String, updateData: Map<String, Any?>): PendingSyncRecord {
        val json = gson.toJson(updateData)
        val rec = PendingSyncRecord(
            entity_type = "IMMUNIZATION",
            operation = "UPDATE",
            record_id = vaccinationId,
            patientName = patientName,
            patientId = vaccinationId,
            payloadJson = json
        )
        store.savePendingRecord(rec)
        refreshFromStore()
        return rec
    }

    fun saveOfflineVaccinationDelete(vaccinationId: String, patientName: String): PendingSyncRecord {
        val rec = PendingSyncRecord(
            entity_type = "IMMUNIZATION",
            operation = "DELETE",
            record_id = vaccinationId,
            patientName = patientName,
            patientId = vaccinationId,
            payloadJson = "{}"
        )
        store.savePendingRecord(rec)
        refreshFromStore()
        return rec
    }

    fun saveOfflineMaternal(maternal: MaternalRecord): PendingSyncRecord {
        val json = gson.toJson(maternal)
        val rec = PendingSyncRecord(
            entity_type = "MATERNAL_HEALTH",
            operation = "CREATE",
            record_id = maternal.maternalId ?: maternal.motherId ?: "MTR-${System.currentTimeMillis()}",
            patientName = maternal.getDisplayName(),
            patientId = maternal.getDisplayId(),
            payloadJson = json
        )
        store.savePendingRecord(rec)
        refreshFromStore()
        return rec
    }

    fun saveOfflineProfilePhoto(workerId: String, localPhotoPath: String, base64Photo: String): PendingSyncRecord {
        val payload = mapOf(
            "workerId" to workerId,
            "localPhotoPath" to localPhotoPath,
            "imageBase64" to base64Photo,
            "isDelete" to false
        )
        val json = gson.toJson(payload)
        val rec = PendingSyncRecord(
            entity_type = "PROFILE_PHOTO",
            recordType = "PROFILE_PHOTO",
            operation = "UPDATE",
            record_id = workerId,
            patientName = "Worker Profile Photo",
            patientId = workerId,
            payloadJson = json
        )
        store.savePendingRecord(rec)
        refreshFromStore()
        return rec
    }

    fun saveOfflineProfilePhotoDelete(workerId: String): PendingSyncRecord {
        val payload = mapOf(
            "workerId" to workerId,
            "isDelete" to true
        )
        val json = gson.toJson(payload)
        val rec = PendingSyncRecord(
            entity_type = "PROFILE_PHOTO",
            recordType = "PROFILE_PHOTO",
            operation = "DELETE",
            record_id = workerId,
            patientName = "Worker Profile Photo",
            patientId = workerId,
            payloadJson = json
        )
        store.savePendingRecord(rec)
        refreshFromStore()
        return rec
    }

    suspend fun syncAll(repository: AshaRepository): Pair<Int, Int> = withContext(Dispatchers.IO) {
        _isSyncing.value = true
        var successCount = 0
        var failCount = 0

        val pending = store.getPendingRecords()

        for (item in pending) {
            val opId = item.operation_id
            store.updateRecordStatus(opId, "Syncing")
            refreshFromStore()

            var isSuccess = false
            var errDetail: String? = null
            var responseObj: SyncSingleResponse? = null

            try {
                val typeMap = object : com.google.gson.reflect.TypeToken<Map<String, Any?>>() {}.type
                val payloadMap: Map<String, Any?> = gson.fromJson(item.payloadJson, typeMap) ?: emptyMap()

                val syncPayload = SyncItemPayload(
                    operationId = opId,
                    entityType = item.entity_type,
                    operation = item.operation,
                    recordId = item.record_id ?: item.patientId ?: opId,
                    payload = payloadMap
                )

                val res = repository.syncSingleItem(syncPayload)
                responseObj = res.getOrNull()
                if (res.isSuccess && responseObj?.success == true) {
                    isSuccess = true
                } else {
                    isSuccess = false
                    errDetail = responseObj?.error ?: res.exceptionOrNull()?.message ?: "Server sync failed"
                }
            } catch (e: Exception) {
                isSuccess = false
                errDetail = e.message
            }

            if (isSuccess) {
                successCount++
                if (item.entity_type == "PROFILE_PHOTO" || item.recordType == "PROFILE_PHOTO") {
                    val tokenManager = TokenManager.getInstance(context)
                    tokenManager.saveProfilePhotoPath(null)
                    if (item.operation == "DELETE" || item.payloadJson.contains("\"isDelete\":true")) {
                        tokenManager.saveProfilePhotoUrl(null)
                    } else {
                        val serverUrl = responseObj?.profilePhotoUrl
                        if (!serverUrl.isNullOrBlank()) {
                            tokenManager.saveProfilePhotoUrl(serverUrl)
                        }
                    }
                }
                store.removePendingRecord(opId)
                store.addSyncEvent(
                    SyncEvent(
                        recordType = item.entity_type,
                        title = "${item.entity_type} synchronized for ${item.patientName}",
                        isSuccess = true
                    )
                )
            } else {
                failCount++
                store.updateRecordStatus(opId, "Failed", errDetail)
                store.addSyncEvent(
                    SyncEvent(
                        recordType = item.entity_type,
                        title = "${item.entity_type} sync failed for ${item.patientName}",
                        isSuccess = false,
                        detail = errDetail
                    )
                )
            }
            refreshFromStore()
        }

        _isSyncing.value = false
        Pair(successCount, failCount)
    }

    fun getLastSyncTime(): String {
        return store.getLastSyncTimestamp() ?: "Never synced"
    }
}
