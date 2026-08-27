package com.example.ashaehrcompanion.data.repository

import com.example.ashaehrcompanion.data.api.ApiConfig
import com.example.ashaehrcompanion.data.api.ApiService
import com.example.ashaehrcompanion.data.local.TokenManager
import com.example.ashaehrcompanion.data.model.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

class AshaRepository(
    private val tokenManager: TokenManager? = null,
    private var apiService: ApiService = ApiService.create(ApiConfig.BASE_URL, tokenManager)
) {

    private suspend fun <T> executeWithFailover(block: suspend (ApiService) -> retrofit2.Response<T>): retrofit2.Response<T> {
        val urlsToTry = (listOf(ApiConfig.BASE_URL) + ApiConfig.CANDIDATE_URLS).distinct()
        var lastException: Exception? = null

        for (url in urlsToTry) {
            try {
                val service = if (url == ApiConfig.BASE_URL) apiService else ApiService.create(url, tokenManager)
                val response = block(service)
                if (url != ApiConfig.BASE_URL) {
                    ApiConfig.BASE_URL = url
                    apiService = service
                }
                return response
            } catch (e: Exception) {
                lastException = e
            }
        }
        throw lastException ?: Exception("Unable to connect to server backend")
    }

    suspend fun checkHealth(): Result<Boolean> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.checkHealth() }
            if (response.isSuccessful) {
                Result.success(true)
            } else {
                Result.failure(Exception("HTTP ${response.code()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun syncBatchItems(request: BatchSyncRequest): Result<BatchSyncResponse> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.syncBatchItems(request) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun syncSingleItem(item: SyncItemPayload): Result<SyncSingleResponse> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.syncSingleItem(item) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    private fun parseHttpError(code: Int, rawMessage: String, errorBody: String?): String {
        return when (code) {
            401 -> "Authentication expired. Please log in again."
            403 -> "Authorization denied. You do not have access to this village record."
            404 -> "Requested record not found on server."
            else -> {
                if (errorBody != null && errorBody.isNotBlank() && errorBody.contains("detail")) {
                    errorBody.substringAfter("\"detail\":\"").substringBefore("\"")
                } else if (rawMessage.isNotBlank()) {
                    rawMessage
                } else {
                    "Server error (Code $code)"
                }
            }
        }
    }

    suspend fun adminLogin(identity: String, password: String): Result<LoginResponse> = withContext(Dispatchers.IO) {
        try {
            val req = mapOf("identity" to identity, "password" to password)
            val response = executeWithFailover { it.adminLogin(req) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun adminGoogleLogin(googleToken: String): Result<LoginResponse> = withContext(Dispatchers.IO) {
        try {
            val req = mapOf("token" to googleToken, "isAdmin" to true)
            val response = executeWithFailover { it.adminGoogleLogin(req) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun adminRequestOtp(email: String): Result<Map<String, Any>> = withContext(Dispatchers.IO) {
        try {
            val req = mapOf("email" to email)
            val response = executeWithFailover { it.adminRequestOtp(req) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun adminVerifyOtp(email: String, otp: String): Result<LoginResponse> = withContext(Dispatchers.IO) {
        try {
            val req = mapOf("email" to email, "otp" to otp)
            val response = executeWithFailover { it.adminVerifyOtp(req) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getAdminDashboardSummary(): Result<Map<String, Any>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.getAdminDashboardSummary() }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun triggerAdminSync(): Result<Map<String, Any>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.triggerAdminSync() }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getPatientsByVillage(): Result<Map<String, Any>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.getPatientsByVillage() }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception(parseHttpError(response.code(), response.message(), response.errorBody()?.string())))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getMaternalRiskDistribution(): Result<Map<String, Any>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.getMaternalRiskDistribution() }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception(parseHttpError(response.code(), response.message(), response.errorBody()?.string())))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getChildHealthStatus(): Result<Map<String, Any>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.getChildHealthStatus() }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception(parseHttpError(response.code(), response.message(), response.errorBody()?.string())))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getAiRiskSummary(): Result<Map<String, Any>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.getAiRiskSummary() }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception(parseHttpError(response.code(), response.message(), response.errorBody()?.string())))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getMonthlyRegistrations(): Result<Map<String, Any>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.getMonthlyRegistrations() }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception(parseHttpError(response.code(), response.message(), response.errorBody()?.string())))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getVaccinationCoverage(): Result<Map<String, Any>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.getVaccinationCoverage() }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception(parseHttpError(response.code(), response.message(), response.errorBody()?.string())))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getAdminRecentActivity(): Result<Map<String, Any>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.getAdminRecentActivity() }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception(parseHttpError(response.code(), response.message(), response.errorBody()?.string())))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getAdminWorkers(): Result<List<Map<String, Any>>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.getAdminWorkers() }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception(parseHttpError(response.code(), response.message(), response.errorBody()?.string())))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getAdminPatients(search: String? = null, village: String? = null): Result<Map<String, Any>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.getAdminPatients(search, village) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception(parseHttpError(response.code(), response.message(), response.errorBody()?.string())))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getAdminProfile(): Result<Map<String, Any>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.getAdminProfile() }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception(parseHttpError(response.code(), response.message(), response.errorBody()?.string())))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun updateAdminProfile(body: Map<String, Any>): Result<Map<String, Any>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.updateAdminProfile(body) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception(parseHttpError(response.code(), response.message(), response.errorBody()?.string())))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun uploadAdminProfilePhoto(part: okhttp3.MultipartBody.Part): Result<Map<String, Any>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.uploadAdminProfilePhoto(part) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception(parseHttpError(response.code(), response.message(), response.errorBody()?.string())))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun deleteAdminProfilePhoto(): Result<Map<String, Any>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.deleteAdminProfilePhoto() }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception(parseHttpError(response.code(), response.message(), response.errorBody()?.string())))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun changeAdminPassword(currentPass: String, newPass: String): Result<Map<String, Any>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover {
                it.changeAdminPassword(mapOf(
                    "currentPassword" to currentPass,
                    "newPassword" to newPass,
                    "confirmPassword" to newPass
                ))
            }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception(parseHttpError(response.code(), response.message(), response.errorBody()?.string())))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getAdminPreferences(): Result<Map<String, Any>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.getAdminPreferences() }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception(parseHttpError(response.code(), response.message(), response.errorBody()?.string())))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun updateAdminPreferences(prefs: Map<String, Boolean>): Result<Map<String, Any>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.updateAdminPreferences(mapOf("preferences" to prefs)) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception(parseHttpError(response.code(), response.message(), response.errorBody()?.string())))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getAdminSessions(): Result<Map<String, Any>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.getAdminSessions() }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception(parseHttpError(response.code(), response.message(), response.errorBody()?.string())))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun terminateAdminSession(sessionId: String): Result<Map<String, Any>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.terminateAdminSession(mapOf("sessionId" to sessionId)) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception(parseHttpError(response.code(), response.message(), response.errorBody()?.string())))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getSystemInfo(): Result<Map<String, Any>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.getSystemInfo() }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception(parseHttpError(response.code(), response.message(), response.errorBody()?.string())))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun login(workerId: String, password: String?): Result<LoginResponse> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.login(LoginRequest(workerId = workerId, password = password)) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(Exception("Unable to connect to server backend (${e.localizedMessage})"))
        }
    }

    suspend fun verifyOtp(workerId: String, otp: String): Result<LoginResponse> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.verifyOtp(VerifyOtpRequest(workerId = workerId, otp = otp)) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(Exception("OTP verification failed (${e.localizedMessage})"))
        }
    }

    suspend fun resendOtp(workerId: String): Result<LoginResponse> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.resendOtp(ResendOtpRequest(workerId = workerId)) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(Exception("Resending OTP failed (${e.localizedMessage})"))
        }
    }

    suspend fun googleLogin(idToken: String? = null, email: String? = null): Result<LoginResponse> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.googleLogin(GoogleLoginRequest(token = idToken, email = email)) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(Exception("Google Sign-In failed (${e.localizedMessage})"))
        }
    }

    suspend fun getCommandCenterSummary(workerId: String, village: String? = null): Result<CommandCenterResponse> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.getCommandCenterSummary(workerId, village) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else if (response.code() == 403) {
                Result.failure(Exception("403 Forbidden: Access denied for village ${village ?: "all"}"))
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getHomeVisits(workerId: String, village: String? = null): Result<List<HomeVisitRecord>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.getHomeVisits(workerId, village) }
            if (response.isSuccessful) {
                Result.success(response.body() ?: emptyList())
            } else if (response.code() == 403) {
                Result.failure(Exception("403 Forbidden: Village unauthorized"))
            } else {
                Result.success(emptyList())
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun createHomeVisit(req: HomeVisitRequest): Result<HomeVisitRecord> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.createHomeVisit(req) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getPatients(workerId: String, village: String? = null): Result<List<Patient>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.getPatients(workerId, village) }
            if (response.isSuccessful && response.body() != null) {
                val jsonElement = response.body()!!
                val gson = com.google.gson.Gson()
                val patientsList = mutableListOf<Patient>()

                if (jsonElement.isJsonObject) {
                    val obj = jsonElement.asJsonObject
                    if (obj.has("patients") && obj.get("patients").isJsonArray) {
                        val arr = obj.getAsJsonArray("patients")
                        arr.forEach { item ->
                            try {
                                val p = gson.fromJson(item, Patient::class.java)
                                if (p != null) patientsList.add(p)
                            } catch (e: Exception) {
                                android.util.Log.e("AshaRepository", "Error parsing patient item: ${e.localizedMessage}")
                            }
                        }
                    }
                } else if (jsonElement.isJsonArray) {
                    val arr = jsonElement.asJsonArray
                    arr.forEach { item ->
                        try {
                            val p = gson.fromJson(item, Patient::class.java)
                            if (p != null) patientsList.add(p)
                        } catch (e: Exception) {
                            android.util.Log.e("AshaRepository", "Error parsing patient item: ${e.localizedMessage}")
                        }
                    }
                }
                android.util.Log.d("AshaRepository", "[Patients API Log] BASE_URL=${ApiConfig.BASE_URL} | URL=/patients/$workerId | HTTP_STATUS=${response.code()} | PATIENT_COUNT=${patientsList.size} | PATIENT_IDS=${patientsList.map { it.getDisplayId() }}")
                Result.success(patientsList)
            } else if (response.code() == 403) {
                Result.failure(Exception("403 Forbidden: Village unauthorized"))
            } else {
                Result.success(emptyList())
            }
        } catch (e: Exception) {
            android.util.Log.e("AshaRepository", "[Patients API Log] EXCEPTION: ${e.localizedMessage}")
            Result.failure(e)
        }
    }

    suspend fun addPatient(patient: Patient): Result<Boolean> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.addPatient(patient) }
            if (response.isSuccessful) {
                Result.success(true)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun updatePatient(patientId: String, data: Map<String, Any?>): Result<Boolean> = withContext(Dispatchers.IO) {
        try {
            val req = UpdatePatientRequest(
                fullName = data["fullName"]?.toString() ?: data["patientName"]?.toString(),
                patientName = data["patientName"]?.toString() ?: data["fullName"]?.toString(),
                age = (data["age"] as? Number)?.toInt() ?: data["age"]?.toString()?.toIntOrNull(),
                gender = data["gender"]?.toString(),
                village = data["village"]?.toString(),
                phone = data["phone"]?.toString() ?: data["mobileNumber"]?.toString(),
                mobileNumber = data["mobileNumber"]?.toString() ?: data["phone"]?.toString(),
                bloodGroup = data["bloodGroup"]?.toString(),
                heightCm = data["heightCm"]?.toString(),
                weightKg = data["weightKg"]?.toString(),
                systolic = data["systolic"]?.toString(),
                diastolic = data["diastolic"]?.toString(),
                bloodSugar = data["bloodSugar"]?.toString(),
                hemoglobin = data["hemoglobin"]?.toString(),
                emergencyContact = data["emergencyContact"]?.toString(),
                address = data["address"]?.toString(),
                medicalHistory = data["medicalHistory"]?.toString(),
                allergies = data["allergies"]?.toString(),
                currentMedication = data["currentMedication"]?.toString() ?: data["currentMedications"]?.toString(),
                currentMedications = data["currentMedications"]?.toString() ?: data["currentMedication"]?.toString(),
                photoUrl = data["photoUrl"]?.toString(),
                status = data["status"]?.toString(),
                pregnancyStatus = data["pregnancyStatus"]?.toString(),
                isPregnant = data["isPregnant"] as? Boolean
            )
            val response = executeWithFailover { it.updatePatient(patientId, req) }
            if (response.isSuccessful) {
                Result.success(true)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun deletePatient(patientId: String): Result<Boolean> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.deletePatient(patientId) }
            if (response.isSuccessful) {
                Result.success(true)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun predictRisk(req: RiskPredictRequest): Result<RiskPredictResponse> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.predictRisk(req) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getRiskPredictions(workerId: String, village: String? = null): Result<List<RiskRecord>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.getRiskPredictions(workerId, village) }
            if (response.isSuccessful) {
                Result.success(response.body() ?: emptyList())
            } else if (response.code() == 403) {
                Result.failure(Exception("403 Forbidden: Village unauthorized"))
            } else {
                Result.success(emptyList())
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getMaternalRecords(workerId: String, village: String? = null): Result<List<MaternalRecord>> = withContext(Dispatchers.IO) {
        try {
            android.util.Log.d("AshaRepository", "[Maternal] Refresh started")
            android.util.Log.d("AshaRepository", "[Maternal] API URL = ${ApiConfig.BASE_URL}maternal/$workerId")

            val response = executeWithFailover { it.getMaternalRecords(workerId, village) }
            if (response.isSuccessful && response.body() != null) {
                val jsonElement = response.body()!!
                val gson = com.google.gson.Gson()
                val recordsList = mutableListOf<MaternalRecord>()

                if (jsonElement.isJsonArray) {
                    jsonElement.asJsonArray.forEach { item ->
                        try {
                            val r = gson.fromJson(item, MaternalRecord::class.java)
                            if (r != null) recordsList.add(r)
                        } catch (e: Exception) {
                            android.util.Log.e("AshaRepository", "[Maternal] Error parsing item: ${e.localizedMessage}")
                        }
                    }
                } else if (jsonElement.isJsonObject) {
                    val obj = jsonElement.asJsonObject
                    val arr = obj.getAsJsonArray("maternal") ?: obj.getAsJsonArray("records") ?: obj.getAsJsonArray("data")
                    arr?.forEach { item ->
                        try {
                            val r = gson.fromJson(item, MaternalRecord::class.java)
                            if (r != null) recordsList.add(r)
                        } catch (e: Exception) {
                            android.util.Log.e("AshaRepository", "[Maternal] Error parsing item: ${e.localizedMessage}")
                        }
                    }
                }

                android.util.Log.d("AshaRepository", "[Maternal] HTTP STATUS = ${response.code()}")
                android.util.Log.d("AshaRepository", "[Maternal] Server maternal count = ${recordsList.size}")
                android.util.Log.d("AshaRepository", "[Maternal] Server maternal IDs = ${recordsList.map { it.getDisplayId() }}")

                Result.success(recordsList)
            } else if (response.code() == 403) {
                Result.failure(Exception("403 Forbidden: Village unauthorized"))
            } else {
                Result.success(emptyList())
            }
        } catch (e: Exception) {
            android.util.Log.e("AshaRepository", "[Maternal] Refresh EXCEPTION: ${e.localizedMessage}")
            Result.failure(e)
        }
    }

    suspend fun addMaternalRecord(record: MaternalRecord): Result<Boolean> = withContext(Dispatchers.IO) {
        try {
            android.util.Log.d("AshaRepository", "[Maternal] Add started")
            val response = executeWithFailover { it.addMaternalRecord(record) }
            android.util.Log.d("AshaRepository", "[Maternal] HTTP STATUS = ${response.code()}")
            if (response.isSuccessful) {
                val resBody = response.body()
                val createdId = resBody?.get("maternalId")?.toString() ?: resBody?.get("id")?.toString() ?: record.getDisplayId()
                android.util.Log.d("AshaRepository", "[Maternal] Created maternal ID = $createdId")
                Result.success(true)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun updateMaternalRecord(motherId: String, data: Map<String, Any?>): Result<Boolean> = withContext(Dispatchers.IO) {
        try {
            android.util.Log.d("AshaRepository", "[Maternal] Edit started")
            android.util.Log.d("AshaRepository", "[Maternal] Maternal ID = $motherId")

            val req = UpdateMaternalRequest(
                motherName = data["motherName"]?.toString() ?: data["fullName"]?.toString() ?: data["patientName"]?.toString(),
                patientName = data["patientName"]?.toString() ?: data["motherName"]?.toString() ?: data["fullName"]?.toString(),
                fullName = data["fullName"]?.toString() ?: data["motherName"]?.toString() ?: data["patientName"]?.toString(),
                age = (data["age"] as? Number)?.toInt() ?: data["age"]?.toString()?.toIntOrNull(),
                village = data["village"]?.toString(),
                mobile = data["mobile"]?.toString() ?: data["phone"]?.toString() ?: data["mobileNumber"]?.toString(),
                phone = data["phone"]?.toString() ?: data["mobile"]?.toString() ?: data["mobileNumber"]?.toString(),
                mobileNumber = data["mobileNumber"]?.toString() ?: data["mobile"]?.toString() ?: data["phone"]?.toString(),
                pregnancyMonth = (data["pregnancyMonth"] as? Number)?.toInt() ?: data["pregnancyMonth"]?.toString()?.toIntOrNull(),
                lmp = data["lmp"]?.toString() ?: data["lmpDate"]?.toString(),
                edd = data["edd"]?.toString() ?: data["eddDate"]?.toString(),
                lmpDate = data["lmpDate"]?.toString() ?: data["lmp"]?.toString(),
                eddDate = data["eddDate"]?.toString() ?: data["edd"]?.toString(),
                bloodGroup = data["bloodGroup"]?.toString(),
                weight = (data["weight"] as? Number)?.toDouble() ?: data["weight"]?.toString()?.toDoubleOrNull(),
                bloodPressure = data["bloodPressure"]?.toString(),
                hemoglobin = (data["hemoglobin"] as? Number)?.toDouble() ?: data["hemoglobin"]?.toString()?.toDoubleOrNull(),
                ancVisits = (data["ancVisits"] as? Number)?.toInt() ?: (data["ancCheckupsCompleted"] as? Number)?.toInt() ?: data["ancVisits"]?.toString()?.toIntOrNull(),
                ancCheckupsCompleted = (data["ancCheckupsCompleted"] as? Number)?.toInt() ?: (data["ancVisits"] as? Number)?.toInt() ?: data["ancCheckupsCompleted"]?.toString()?.toIntOrNull(),
                ancVisitsCount = (data["ancVisitsCount"] as? Number)?.toInt() ?: (data["ancVisits"] as? Number)?.toInt(),
                ironTablets = data["ironTablets"] as? Boolean ?: (data["ironTablets"]?.toString()?.lowercase() == "yes"),
                highRisk = data["highRisk"] as? Boolean ?: (data["highRisk"]?.toString()?.lowercase() == "yes" || data["riskStatus"]?.toString()?.contains("High", ignoreCase = true) == true),
                riskStatus = data["riskStatus"]?.toString() ?: (if (data["highRisk"] == true) "High Risk" else "Normal"),
                riskFactor = data["riskFactor"]?.toString(),
                remarks = data["remarks"]?.toString() ?: data["clinicalRemarks"]?.toString() ?: data["notes"]?.toString(),
                clinicalRemarks = data["clinicalRemarks"]?.toString() ?: data["remarks"]?.toString() ?: data["notes"]?.toString(),
                status = data["status"]?.toString(),
                notes = data["notes"]?.toString() ?: data["remarks"]?.toString()
            )

            val response = executeWithFailover { it.updateMaternalRecord(motherId, req) }
            android.util.Log.d("AshaRepository", "[Maternal] HTTP STATUS = ${response.code()}")
            if (response.isSuccessful) {
                Result.success(true)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun deleteMaternalRecord(motherId: String): Result<Boolean> = withContext(Dispatchers.IO) {
        try {
            android.util.Log.d("AshaRepository", "[Maternal] Delete started")
            android.util.Log.d("AshaRepository", "[Maternal] Maternal ID = $motherId")

            val response = executeWithFailover { it.deleteMaternalRecord(motherId) }
            android.util.Log.d("AshaRepository", "[Maternal] HTTP STATUS = ${response.code()}")
            if (response.isSuccessful) {
                Result.success(true)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getChildren(workerId: String, village: String? = null): Result<List<ChildRecord>> = withContext(Dispatchers.IO) {
        try {
            android.util.Log.d("AshaRepository", "[Child] Refresh started")
            android.util.Log.d("AshaRepository", "[Child] Worker ID = $workerId, Village = $village")

            val response = executeWithFailover { it.getChildren(workerId, village) }
            android.util.Log.d("AshaRepository", "[Child] HTTP STATUS = ${response.code()}")

            if (response.isSuccessful) {
                val jsonElem = response.body()
                val gson = com.google.gson.Gson()
                val recordsList = mutableListOf<ChildRecord>()
                if (jsonElem != null) {
                    if (jsonElem.isJsonArray) {
                        jsonElem.asJsonArray.forEach { elem ->
                            try {
                                recordsList.add(gson.fromJson(elem, ChildRecord::class.java))
                            } catch (e: Exception) {
                                android.util.Log.e("AshaRepository", "[Child] Json parsing exception: ${e.message}")
                            }
                        }
                    } else if (jsonElem.isJsonObject) {
                        val obj = jsonElem.asJsonObject
                        val arr = obj.getAsJsonArray("children") ?: obj.getAsJsonArray("records") ?: obj.getAsJsonArray("data")
                        arr?.forEach { elem ->
                            try {
                                recordsList.add(gson.fromJson(elem, ChildRecord::class.java))
                            } catch (e: Exception) {
                                android.util.Log.e("AshaRepository", "[Child] Json parsing exception: ${e.message}")
                            }
                        }
                    }
                }
                android.util.Log.d("AshaRepository", "[Child] Server child count = ${recordsList.size}")
                android.util.Log.d("AshaRepository", "[Child] Server child IDs = ${recordsList.map { it.getDisplayId() }}")
                Result.success(recordsList)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                android.util.Log.e("AshaRepository", "[Child] GET children error: $err")
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            android.util.Log.e("AshaRepository", "[Child] Network exception: ${e.message}")
            Result.failure(e)
        }
    }

    suspend fun addChildRecord(record: ChildRecord): Result<Boolean> = withContext(Dispatchers.IO) {
        try {
            android.util.Log.d("AshaRepository", "[Child] Add started")
            android.util.Log.d("AshaRepository", "[Child] Name = ${record.getDisplayName()}, Village = ${record.village}")

            val response = executeWithFailover { it.addChildRecord(record) }
            android.util.Log.d("AshaRepository", "[Child] HTTP STATUS = ${response.code()}")

            if (response.isSuccessful) {
                val resBody = response.body()
                android.util.Log.d("AshaRepository", "[Child] Created record result = $resBody")
                Result.success(true)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                android.util.Log.e("AshaRepository", "[Child] Add error: $err")
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            android.util.Log.e("AshaRepository", "[Child] Network exception: ${e.message}")
            Result.failure(e)
        }
    }

    suspend fun updateChildRecord(childId: String, data: Map<String, Any?>): Result<Boolean> = withContext(Dispatchers.IO) {
        try {
            android.util.Log.d("AshaRepository", "[Child] Edit started")
            android.util.Log.d("AshaRepository", "[Child] Child ID = $childId")

            val req = UpdateChildRequest(
                childName = data["childName"]?.toString() ?: data["name"]?.toString() ?: data["fullName"]?.toString(),
                name = data["name"]?.toString() ?: data["childName"]?.toString(),
                fullName = data["fullName"]?.toString() ?: data["childName"]?.toString(),
                motherName = data["motherName"]?.toString() ?: data["parentName"]?.toString() ?: data["guardianName"]?.toString(),
                parentName = data["parentName"]?.toString() ?: data["motherName"]?.toString(),
                guardianName = data["guardianName"]?.toString() ?: data["motherName"]?.toString(),
                dob = data["dob"]?.toString(),
                gender = data["gender"]?.toString(),
                village = data["village"]?.toString(),
                age = (data["age"] as? Number)?.toInt() ?: data["age"]?.toString()?.toIntOrNull(),
                ageMonths = (data["ageMonths"] as? Number)?.toInt() ?: data["ageMonths"]?.toString()?.toIntOrNull(),
                bloodGroup = data["bloodGroup"]?.toString(),
                birthWeight = (data["birthWeight"] as? Number)?.toDouble() ?: data["birthWeight"]?.toString()?.toDoubleOrNull(),
                weight = (data["weight"] as? Number)?.toDouble() ?: (data["currentWeight"] as? Number)?.toDouble() ?: data["weight"]?.toString()?.toDoubleOrNull(),
                currentWeight = (data["currentWeight"] as? Number)?.toDouble() ?: (data["weight"] as? Number)?.toDouble() ?: data["currentWeight"]?.toString()?.toDoubleOrNull(),
                height = (data["height"] as? Number)?.toDouble() ?: data["height"]?.toString()?.toDoubleOrNull(),
                growthStatus = data["growthStatus"]?.toString() ?: data["nutritionStatus"]?.toString(),
                nutritionStatus = data["nutritionStatus"]?.toString() ?: data["growthStatus"]?.toString(),
                healthStatus = data["healthStatus"]?.toString() ?: data["growthStatus"]?.toString(),
                vaccinationStatus = data["vaccinationStatus"]?.toString(),
                vaccinationStage = data["vaccinationStage"]?.toString(),
                vaccineName = data["vaccineName"]?.toString() ?: data["nextVaccine"]?.toString(),
                nextVaccine = data["nextVaccine"]?.toString() ?: data["vaccineName"]?.toString(),
                nextVaccineDate = data["nextVaccineDate"]?.toString() ?: data["nextVaccineDueDate"]?.toString(),
                nextVaccineDueDate = data["nextVaccineDueDate"]?.toString() ?: data["nextVaccineDate"]?.toString(),
                allergies = data["allergies"]?.toString(),
                medicalHistory = data["medicalHistory"]?.toString(),
                doctorNotes = data["doctorNotes"]?.toString() ?: data["clinicalNotes"]?.toString(),
                clinicalNotes = data["clinicalNotes"]?.toString() ?: data["doctorNotes"]?.toString()
            )

            val response = executeWithFailover { it.updateChildRecord(childId, req) }
            android.util.Log.d("AshaRepository", "[Child] HTTP STATUS = ${response.code()}")

            if (response.isSuccessful) {
                Result.success(true)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                android.util.Log.e("AshaRepository", "[Child] Update error: $err")
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            android.util.Log.e("AshaRepository", "[Child] Network exception: ${e.message}")
            Result.failure(e)
        }
    }

    suspend fun deleteChildRecord(childId: String): Result<Boolean> = withContext(Dispatchers.IO) {
        try {
            android.util.Log.d("AshaRepository", "[Child] Delete started")
            android.util.Log.d("AshaRepository", "[Child] Child ID = $childId")

            val response = executeWithFailover { it.deleteChildRecord(childId) }
            android.util.Log.d("AshaRepository", "[Child] HTTP STATUS = ${response.code()}")

            if (response.isSuccessful) {
                Result.success(true)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                android.util.Log.e("AshaRepository", "[Child] Delete error: $err")
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            android.util.Log.e("AshaRepository", "[Child] Network exception: ${e.message}")
            Result.failure(e)
        }
    }

    suspend fun getVaccinations(workerId: String, village: String? = null): Result<List<VaccinationRecord>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.getVaccinations(workerId, village) }
            if (response.isSuccessful) {
                Result.success(response.body() ?: emptyList())
            } else if (response.code() == 403) {
                Result.failure(Exception("403 Forbidden: Village unauthorized"))
            } else {
                Result.success(emptyList())
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun addVaccination(record: VaccinationRecord): Result<Boolean> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.addVaccination(record) }
            if (response.isSuccessful) {
                Result.success(true)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun updateVaccination(vaccinationId: String, data: Map<String, Any?>): Result<Boolean> = withContext(Dispatchers.IO) {
        try {
            val req = UpdateVaccinationRequest(
                childId = data["childId"]?.toString() ?: data["child_id"]?.toString() ?: data["patientId"]?.toString(),
                child_id = data["child_id"]?.toString() ?: data["childId"]?.toString(),
                childName = data["childName"]?.toString() ?: data["child_name"]?.toString(),
                child_name = data["child_name"]?.toString() ?: data["childName"]?.toString(),
                patientName = data["patientName"]?.toString() ?: data["motherName"]?.toString(),
                motherName = data["motherName"]?.toString() ?: data["mother_name"]?.toString(),
                mother_name = data["mother_name"]?.toString() ?: data["motherName"]?.toString(),
                parentName = data["parentName"]?.toString(),
                dob = data["dob"]?.toString() ?: data["date_of_birth"]?.toString(),
                date_of_birth = data["date_of_birth"]?.toString() ?: data["dob"]?.toString(),
                age = data["age"]?.toString() ?: data["child_age"]?.toString(),
                child_age = data["child_age"]?.toString() ?: data["age"]?.toString(),
                village = data["village"]?.toString(),
                gender = data["gender"]?.toString(),
                vaccineStage = data["vaccineStage"]?.toString() ?: data["vaccination_stage"]?.toString() ?: data["doseNumber"]?.toString(),
                vaccination_stage = data["vaccination_stage"]?.toString() ?: data["vaccineStage"]?.toString(),
                doseNumber = data["doseNumber"]?.toString() ?: data["vaccineStage"]?.toString(),
                vaccineName = data["vaccineName"]?.toString() ?: data["vaccine_name"]?.toString() ?: data["vaccine"]?.toString(),
                vaccine_name = data["vaccine_name"]?.toString() ?: data["vaccineName"]?.toString(),
                vaccine = data["vaccine"]?.toString() ?: data["vaccineName"]?.toString(),
                dueDate = data["dueDate"]?.toString() ?: data["nextDueDate"]?.toString() ?: data["scheduledDate"]?.toString(),
                scheduledDate = data["scheduledDate"]?.toString() ?: data["dueDate"]?.toString(),
                scheduled_due_date = data["scheduled_due_date"]?.toString() ?: data["dueDate"]?.toString(),
                administeredDate = data["administeredDate"]?.toString() ?: data["administered_date"]?.toString() ?: data["vaccinationDate"]?.toString(),
                administered_date = data["administered_date"]?.toString() ?: data["administeredDate"]?.toString(),
                vaccinationDate = data["vaccinationDate"]?.toString() ?: data["administeredDate"]?.toString(),
                givenDate = data["givenDate"]?.toString() ?: data["administeredDate"]?.toString(),
                healthCenter = data["healthCenter"]?.toString() ?: data["health_center_phc"]?.toString(),
                health_center_phc = data["health_center_phc"]?.toString() ?: data["healthCenter"]?.toString(),
                batchNumber = data["batchNumber"]?.toString() ?: data["vaccine_batch_number"]?.toString(),
                vaccine_batch_number = data["vaccine_batch_number"]?.toString() ?: data["batchNumber"]?.toString(),
                administeredBy = data["administeredBy"]?.toString() ?: data["administered_by"]?.toString(),
                administered_by = data["administered_by"]?.toString() ?: data["administeredBy"]?.toString(),
                remarks = data["remarks"]?.toString() ?: data["clinical_notes"]?.toString() ?: data["notes"]?.toString(),
                clinical_notes = data["clinical_notes"]?.toString() ?: data["remarks"]?.toString(),
                notes = data["notes"]?.toString() ?: data["remarks"]?.toString(),
                status = data["status"]?.toString()
            )
            val response = executeWithFailover { it.updateVaccination(vaccinationId, req) }
            if (response.isSuccessful) {
                Result.success(true)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun deleteVaccination(vaccinationId: String): Result<Boolean> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.deleteVaccination(vaccinationId) }
            if (response.isSuccessful) {
                Result.success(true)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getImmunizationAnalytics(village: String? = null): Result<ImmunizationAnalyticsResponse> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.getImmunizationAnalytics(village) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun updateHomeVisit(visitId: String, data: Map<String, Any?>): Result<Boolean> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.updateHomeVisit(visitId, data) }
            if (response.isSuccessful) {
                Result.success(true)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun deleteHomeVisit(visitId: String): Result<Boolean> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.deleteHomeVisit(visitId) }
            if (response.isSuccessful) {
                Result.success(true)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun deleteRiskPrediction(recordId: String): Result<Boolean> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.deleteRiskPrediction(recordId) }
            if (response.isSuccessful) {
                Result.success(true)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getWorkerProfile(workerId: String): Result<Map<String, Any>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.getWorkerProfile(workerId) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun uploadProfilePhoto(workerId: String, base64Photo: String): Result<String> = withContext(Dispatchers.IO) {
        try {
            val payload = mapOf(
                "workerId" to workerId,
                "profileImage" to base64Photo,
                "imageBase64" to base64Photo
            )
            val response = executeWithFailover { it.uploadProfilePhotoJson(payload) }
            if (response.isSuccessful && response.body() != null) {
                val body = response.body()!!
                val url = body["profilePhotoUrl"]?.toString() ?: body["profileImage"]?.toString() ?: ""
                Result.success(url)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun deleteProfilePhoto(workerId: String): Result<Boolean> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.deleteProfilePhoto(workerId) }
            if (response.isSuccessful) {
                Result.success(true)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun updateProfile(profileData: Map<String, Any?>): Result<Boolean> = withContext(Dispatchers.IO) {
        try {
            val req = UpdateProfileRequest(
                name = profileData["name"]?.toString() ?: profileData["fullName"]?.toString(),
                fullName = profileData["fullName"]?.toString() ?: profileData["name"]?.toString(),
                email = profileData["email"]?.toString(),
                phone = profileData["phone"]?.toString(),
                assignedVillages = profileData["assignedVillages"] as? List<String>,
                phc = profileData["phc"]?.toString(),
                district = profileData["district"]?.toString()
            )
            val response = executeWithFailover { it.updateProfile(req) }
            if (response.isSuccessful) {
                Result.success(true)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun changePassword(oldPass: String, newPass: String): Result<Boolean> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.changePassword(mapOf("oldPassword" to oldPass, "newPassword" to newPass)) }
            if (response.isSuccessful) {
                Result.success(true)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun requestForgotPassword(identity: String): Result<Map<String, Any>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.requestForgotPassword(mapOf("identity" to identity, "workerId" to identity, "email" to identity)) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(Exception(e.localizedMessage ?: "Unable to connect to server backend"))
        }
    }

    suspend fun verifyForgotPasswordOtp(identity: String, otp: String): Result<Map<String, Any>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.verifyForgotPasswordOtp(mapOf("identity" to identity, "otp" to otp, "otpCode" to otp)) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(Exception(e.localizedMessage ?: "OTP verification failed"))
        }
    }

    suspend fun resetForgotPassword(identity: String, resetToken: String, newPassword: String): Result<Map<String, Any>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.resetForgotPassword(mapOf("identity" to identity, "resetToken" to resetToken, "newPassword" to newPassword)) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(Exception(e.localizedMessage ?: "Password reset failed"))
        }
    }

    suspend fun getPatientConsultations(patientId: String): Result<List<ConsultationRecord>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.getPatientConsultations(patientId) }
            if (response.isSuccessful) {
                Result.success(response.body() ?: emptyList())
            } else {
                Result.success(emptyList())
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun addConsultation(request: AddConsultationRequest): Result<Boolean> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.addConsultation(request) }
            if (response.isSuccessful) {
                Result.success(true)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun updateConsultation(cId: String, request: UpdateConsultationRequest): Result<Boolean> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.updateConsultation(cId, request) }
            if (response.isSuccessful) {
                Result.success(true)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun deleteConsultation(cId: String): Result<Boolean> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.deleteConsultation(cId) }
            if (response.isSuccessful) {
                Result.success(true)
            } else {
                val err = parseHttpError(response.code(), response.message(), response.errorBody()?.string())
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getAllConsultations(workerId: String? = null, village: String? = null): Result<List<Map<String, Any>>> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.getConsultations(workerId, village) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.success(emptyList())
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getReportsMasterData(workerId: String? = null, village: String? = null): Result<com.google.gson.JsonObject?> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover {
                if (workerId != null && workerId != "all") {
                    it.getReportsMasterData(workerId, village)
                } else {
                    it.getReportsMasterDataAll(village)
                }
            }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body())
            } else {
                Result.success(null)
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun downloadPdfReport(workerId: String? = null, village: String? = null): Result<okhttp3.ResponseBody> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.downloadPdfReport(workerId, village) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("PDF report generation failed (${response.code()})"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun downloadExcelReport(workerId: String? = null, village: String? = null): Result<okhttp3.ResponseBody> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.downloadExcelReport(workerId, village) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Excel report generation failed (${response.code()})"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun downloadCsvReport(workerId: String? = null, village: String? = null): Result<okhttp3.ResponseBody> = withContext(Dispatchers.IO) {
        try {
            val response = executeWithFailover { it.downloadCsvReport(workerId, village) }
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("CSV report generation failed (${response.code()})"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}

private fun String?.isNull_or_blank(): Boolean {
    return this == null || this.trim().isEmpty()
}
