package com.example.ashaehrcompanion.data.api

object ApiConfig {
    // Physical device LAN connection to FastAPI server running on laptop hotspot or local WiFi / emulator
    var BASE_URL = "http://10.0.2.2:8000/"

    val CANDIDATE_URLS = listOf(
        "http://10.0.2.2:8000/",
        "http://172.18.107.126:8000/",
        "http://192.168.137.1:8000/",
        "http://192.168.1.5:8000/",
        "http://192.168.1.2:8000/",
        "http://192.168.1.3:8000/",
        "http://192.168.1.4:8000/",
        "http://192.168.1.6:8000/",
        "http://192.168.1.7:8000/",
        "http://192.168.1.8:8000/",
        "http://192.168.1.9:8000/",
        "http://192.168.1.10:8000/",
        "http://192.168.0.100:8000/",
        "http://192.168.29.1:8000/",
        "http://127.0.0.1:8000/"
    )
    
    const val DEFAULT_WORKER_ID = "ASH-1001"
    const val GOOGLE_WEB_CLIENT_ID = "1058296317208-ashaehrcompanion.apps.googleusercontent.com"

    fun getProfilePhotoFullUrl(rawUrl: String?): String? {
        if (rawUrl.isNullOrBlank()) return null
        if (rawUrl.startsWith("http://") || rawUrl.startsWith("https://") || rawUrl.startsWith("file://") || rawUrl.startsWith("content://")) {
            return rawUrl
        }
        val baseUrl = BASE_URL.trimEnd('/')
        val relative = if (rawUrl.startsWith("/")) rawUrl else "/$rawUrl"
        return "$baseUrl$relative"
    }
}
