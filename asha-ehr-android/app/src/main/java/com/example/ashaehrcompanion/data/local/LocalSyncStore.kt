package com.example.ashaehrcompanion.data.local

import android.content.Context
import com.google.gson.Gson
import com.google.gson.reflect.TypeToken
import java.io.File
import java.text.SimpleDateFormat
import java.util.*

data class PendingSyncRecord(
    val operation_id: String = "SYNC-${System.currentTimeMillis()}-${UUID.randomUUID().toString().take(5)}",
    val localId: String = operation_id,
    val entity_type: String = "PATIENT", // "PATIENT", "MATERNAL_HEALTH", "CHILD_HEALTH", "IMMUNIZATION", "HOME_VISIT"
    val recordType: String = entity_type,
    val operation: String = "CREATE",
    val actionType: String = operation,
    val record_id: String? = null,
    val targetId: String? = record_id,
    val patientName: String = "Patient",
    val patientId: String? = record_id,
    val created_at: String = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US).format(Date()),
    val createdDate: String = created_at,
    var status: String = "pending", // "pending", "syncing", "synced", "failed"
    val payloadJson: String = "{}",
    var retry_count: Int = 0,
    var last_error: String? = null,
    var errorMessage: String? = last_error
)

data class SyncEvent(
    val eventId: String = UUID.randomUUID().toString(),
    val recordType: String,
    val title: String,
    val timestamp: String = SimpleDateFormat("yyyy-MM-dd HH:mm", Locale.US).format(Date()),
    val isSuccess: Boolean,
    val detail: String? = null
)

class LocalSyncStore(private val context: Context) {
    private val gson = Gson()
    private val pendingFile = File(context.filesDir, "pending_sync_records.json")
    private val historyFile = File(context.filesDir, "sync_history_events.json")

    @Synchronized
    fun getPendingRecords(): List<PendingSyncRecord> {
        return try {
            if (!pendingFile.exists()) return emptyList()
            val json = pendingFile.readText()
            val type = object : TypeToken<List<PendingSyncRecord>>() {}.type
            gson.fromJson(json, type) ?: emptyList()
        } catch (e: Exception) {
            emptyList()
        }
    }

    @Synchronized
    fun savePendingRecord(record: PendingSyncRecord) {
        val current = getPendingRecords().toMutableList()
        current.removeAll { it.localId == record.localId }
        current.add(0, record)
        val json = gson.toJson(current)
        pendingFile.writeText(json)
    }

    @Synchronized
    fun updateRecordStatus(localId: String, newStatus: String, errorMsg: String? = null) {
        val current = getPendingRecords().toMutableList()
        val item = current.find { it.localId == localId }
        if (item != null) {
            item.status = newStatus
            item.errorMessage = errorMsg
            val json = gson.toJson(current)
            pendingFile.writeText(json)
        }
    }

    @Synchronized
    fun removePendingRecord(localId: String) {
        val current = getPendingRecords().toMutableList()
        current.removeAll { it.localId == localId }
        val json = gson.toJson(current)
        pendingFile.writeText(json)
    }

    @Synchronized
    fun getSyncHistory(): List<SyncEvent> {
        return try {
            if (!historyFile.exists()) return emptyList()
            val json = historyFile.readText()
            val type = object : TypeToken<List<SyncEvent>>() {}.type
            gson.fromJson(json, type) ?: emptyList()
        } catch (e: Exception) {
            emptyList()
        }
    }

    @Synchronized
    fun addSyncEvent(event: SyncEvent) {
        val current = getSyncHistory().toMutableList()
        current.add(0, event)
        // Keep last 50 events
        val trimmed = current.take(50)
        val json = gson.toJson(trimmed)
        historyFile.writeText(json)
    }

    @Synchronized
    fun getLastSyncTimestamp(): String? {
        val history = getSyncHistory()
        return history.firstOrNull { it.isSuccess }?.timestamp
    }
}
