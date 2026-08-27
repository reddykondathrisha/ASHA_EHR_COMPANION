package com.example.ashaehrcompanion.data.local

import android.content.Context
import android.content.SharedPreferences

class TokenManager(context: Context) {
    private val prefs: SharedPreferences =
        context.getSharedPreferences("asha_ehr_prefs", Context.MODE_PRIVATE)

    companion object {
        private const val KEY_JWT_TOKEN = "jwt_token"
        private const val KEY_WORKER_ID = "worker_id"
        private const val KEY_WORKER_NAME = "worker_name"
        private const val KEY_WORKER_EMAIL = "worker_email"
        private const val KEY_WORKER_ROLE = "worker_role"
        private const val KEY_ASSIGNED_VILLAGES = "assigned_villages"
        private const val KEY_PROFILE_PHOTO_PATH = "profile_photo_path"
        private const val KEY_PROFILE_PHOTO_URL = "profile_photo_url"

        @Volatile
        private var INSTANCE: TokenManager? = null

        fun getInstance(context: Context): TokenManager {
            return INSTANCE ?: synchronized(this) {
                val instance = TokenManager(context.applicationContext)
                INSTANCE = instance
                instance
            }
        }
    }

    fun saveSession(
        token: String?,
        workerId: String?,
        name: String? = null,
        email: String? = null,
        role: String? = null,
        assignedVillages: List<String>? = null
    ) {
        val editor = prefs.edit()
        token?.let { editor.putString(KEY_JWT_TOKEN, it) }
        workerId?.let { editor.putString(KEY_WORKER_ID, it) }
        name?.let { editor.putString(KEY_WORKER_NAME, it) }
        email?.let { editor.putString(KEY_WORKER_EMAIL, it) }
        role?.let { editor.putString(KEY_WORKER_ROLE, it) }
        assignedVillages?.let {
            editor.putStringSet(KEY_ASSIGNED_VILLAGES, it.toSet())
        }
        editor.apply()
    }

    fun getToken(): String? {
        return prefs.getString(KEY_JWT_TOKEN, null)
    }

    fun getWorkerId(): String {
        return prefs.getString(KEY_WORKER_ID, "ASH-1001") ?: "ASH-1001"
    }

    fun getWorkerName(): String {
        return prefs.getString(KEY_WORKER_NAME, "ASHA Health Worker") ?: "ASHA Health Worker"
    }

    fun getWorkerEmail(): String {
        return prefs.getString(KEY_WORKER_EMAIL, "saveethas170@gmail.com") ?: "saveethas170@gmail.com"
    }

    fun getWorkerRole(): String {
        return prefs.getString(KEY_WORKER_ROLE, "worker") ?: "worker"
    }

    fun getAssignedVillages(): List<String> {
        val set = prefs.getStringSet(KEY_ASSIGNED_VILLAGES, null)
        return set?.toList() ?: listOf("Sakibanda")
    }

    fun updateAssignedVillages(villages: List<String>) {
        prefs.edit().putStringSet(KEY_ASSIGNED_VILLAGES, villages.toSet()).apply()
    }

    fun getProfilePhotoPath(): String? {
        return prefs.getString(KEY_PROFILE_PHOTO_PATH, null)
    }

    fun saveProfilePhotoPath(path: String?) {
        prefs.edit().putString(KEY_PROFILE_PHOTO_PATH, path).apply()
    }

    fun getProfilePhotoUrl(): String? {
        return prefs.getString(KEY_PROFILE_PHOTO_URL, null)
    }

    fun saveProfilePhotoUrl(url: String?) {
        prefs.edit().putString(KEY_PROFILE_PHOTO_URL, url).apply()
    }

    fun clearProfilePhoto() {
        prefs.edit().remove(KEY_PROFILE_PHOTO_PATH).remove(KEY_PROFILE_PHOTO_URL).apply()
    }

    fun clearSession() {
        prefs.edit().clear().apply()
    }

    fun isLoggedIn(): Boolean {
        return !getToken().isNullOrBlank()
    }
}
