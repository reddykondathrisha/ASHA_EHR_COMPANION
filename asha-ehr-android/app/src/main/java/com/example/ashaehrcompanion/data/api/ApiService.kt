package com.example.ashaehrcompanion.data.api

import com.example.ashaehrcompanion.data.local.TokenManager
import com.example.ashaehrcompanion.data.model.*
import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Response
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import retrofit2.http.*
import java.util.concurrent.TimeUnit

interface ApiService {
    @GET("health")
    suspend fun checkHealth(): Response<Map<String, Any>>

    @POST("sync")
    suspend fun syncSingleItem(@Body data: SyncItemPayload): Response<SyncSingleResponse>

    @POST("sync/batch")
    suspend fun syncBatchItems(@Body data: BatchSyncRequest): Response<BatchSyncResponse>

    @POST("login")
    suspend fun login(@Body req: LoginRequest): Response<LoginResponse>

    @POST("verify-otp")
    suspend fun verifyOtp(@Body req: VerifyOtpRequest): Response<LoginResponse>

    @POST("resend-otp")
    suspend fun resendOtp(@Body req: ResendOtpRequest): Response<LoginResponse>

    @POST("google-login")
    suspend fun googleLogin(@Body req: GoogleLoginRequest): Response<LoginResponse>

    @POST("forgot-password/request")
    suspend fun requestForgotPassword(@Body req: Map<String, String>): Response<Map<String, Any>>

    @POST("forgot-password/verify-otp")
    suspend fun verifyForgotPasswordOtp(@Body req: Map<String, String>): Response<Map<String, Any>>

    @POST("forgot-password/reset")
    suspend fun resetForgotPassword(@Body req: Map<String, String>): Response<Map<String, Any>>

    // --- ADMIN SYSTEM & DASHBOARD ---
    @POST("admin/login")
    suspend fun adminLogin(@Body req: Map<String, String>): Response<LoginResponse>

    @POST("admin/google-login")
    suspend fun adminGoogleLogin(@Body req: Map<String, Any>): Response<LoginResponse>

    @POST("admin/otp/request")
    suspend fun adminRequestOtp(@Body req: Map<String, String>): Response<Map<String, Any>>

    @POST("admin/otp/verify")
    suspend fun adminVerifyOtp(@Body req: Map<String, String>): Response<LoginResponse>

    @GET("admin/dashboard/summary")
    suspend fun getAdminDashboardSummary(): Response<Map<String, Any>>

    @GET("admin/dashboard/patients-by-village")
    suspend fun getPatientsByVillage(): Response<Map<String, Any>>

    @GET("admin/dashboard/maternal-risk")
    suspend fun getMaternalRiskDistribution(): Response<Map<String, Any>>

    @GET("admin/dashboard/child-health")
    suspend fun getChildHealthStatus(): Response<Map<String, Any>>

    @GET("admin/dashboard/ai-risk")
    suspend fun getAiRiskSummary(): Response<Map<String, Any>>

    @GET("admin/dashboard/monthly-registrations")
    suspend fun getMonthlyRegistrations(): Response<Map<String, Any>>

    @GET("admin/dashboard/vaccination-coverage")
    suspend fun getVaccinationCoverage(): Response<Map<String, Any>>

    @GET("admin/dashboard/recent-activity")
    suspend fun getAdminRecentActivity(): Response<Map<String, Any>>

    @POST("admin/sync")
    suspend fun triggerAdminSync(): Response<Map<String, Any>>

    @GET("admin/profile")
    suspend fun getAdminProfile(): Response<Map<String, Any>>

    @PUT("admin/profile")
    suspend fun updateAdminProfile(@Body req: Map<String, Any>): Response<Map<String, Any>>

    @Multipart
    @POST("admin/profile-photo")
    suspend fun uploadAdminProfilePhoto(
        @Part file: okhttp3.MultipartBody.Part
    ): Response<Map<String, Any>>

    @DELETE("admin/profile-photo")
    suspend fun deleteAdminProfilePhoto(): Response<Map<String, Any>>

    @POST("admin/change-password")
    suspend fun changeAdminPassword(
        @Body req: Map<String, String>
    ): Response<Map<String, Any>>

    @GET("admin/preferences")
    suspend fun getAdminPreferences(): Response<Map<String, Any>>

    @PUT("admin/preferences")
    suspend fun updateAdminPreferences(
        @Body req: Map<String, Any>
    ): Response<Map<String, Any>>

    @GET("admin/sessions")
    suspend fun getAdminSessions(): Response<Map<String, Any>>

    @POST("admin/sessions/terminate")
    suspend fun terminateAdminSession(
        @Body req: Map<String, String>
    ): Response<Map<String, Any>>

    @GET("system/info")
    suspend fun getSystemInfo(): Response<Map<String, Any>>

    @GET("api/dashboard/{worker_id}")
    suspend fun getDashboardMetrics(
        @Path("worker_id") workerId: String = "all",
        @Query("village") village: String? = null
    ): Response<Map<String, Any>>

    @GET("command-center-summary")
    suspend fun getCommandCenterSummary(
        @Query("worker_id") workerId: String? = null,
        @Query("village") village: String? = null
    ): Response<CommandCenterResponse>

    // --- PATIENTS ---
    @GET("patients/{workerId}")
    suspend fun getPatients(
        @Path("workerId") workerId: String,
        @Query("village") village: String? = null
    ): Response<com.google.gson.JsonElement>

    @POST("patients")
    suspend fun addPatient(
        @Body patient: Patient
    ): Response<Map<String, Any>>

    @PUT("patients/{patient_id}")
    suspend fun updatePatient(
        @Path("patient_id") patientId: String,
        @Body request: UpdatePatientRequest
    ): Response<Map<String, Any>>

    @DELETE("patients/{patient_id}")
    suspend fun deletePatient(
        @Path("patient_id") patientId: String
    ): Response<Map<String, Any>>

    // --- MATERNAL ---
    @GET("maternal/{workerId}")
    suspend fun getMaternalRecords(
        @Path("workerId") workerId: String,
        @Query("village") village: String? = null
    ): Response<com.google.gson.JsonElement>

    @POST("add-maternal")
    suspend fun addMaternalRecord(
        @Body record: MaternalRecord
    ): Response<Map<String, Any>>

    @PUT("update-maternal/{mother_id}")
    suspend fun updateMaternalRecord(
        @Path("mother_id") motherId: String,
        @Body request: UpdateMaternalRequest
    ): Response<Map<String, Any>>

    @DELETE("delete-maternal/{mother_id}")
    suspend fun deleteMaternalRecord(
        @Path("mother_id") motherId: String
    ): Response<Map<String, Any>>

    // --- CHILD ---
    @GET("children/{workerId}")
    suspend fun getChildren(
        @Path("workerId") workerId: String,
        @Query("village") village: String? = null
    ): Response<com.google.gson.JsonElement>

    @POST("add-child")
    suspend fun addChildRecord(
        @Body record: ChildRecord
    ): Response<Map<String, Any>>

    @PUT("update-child/{child_id}")
    suspend fun updateChildRecord(
        @Path("child_id") childId: String,
        @Body request: UpdateChildRequest
    ): Response<Map<String, Any>>

    @DELETE("delete-child/{child_id}")
    suspend fun deleteChildRecord(
        @Path("child_id") childId: String
    ): Response<Map<String, Any>>

    // --- VACCINATIONS ---
    @GET("vaccinations/{workerId}")
    suspend fun getVaccinations(
        @Path("workerId") workerId: String,
        @Query("village") village: String? = null
    ): Response<List<VaccinationRecord>>

    @POST("add-vaccination")
    suspend fun addVaccination(
        @Body record: VaccinationRecord
    ): Response<Map<String, Any>>

    @PUT("update-vaccination/{vaccination_id}")
    suspend fun updateVaccination(
        @Path("vaccination_id") vaccinationId: String,
        @Body request: UpdateVaccinationRequest
    ): Response<Map<String, Any>>

    @DELETE("delete-vaccination/{vaccination_id}")
    suspend fun deleteVaccination(
        @Path("vaccination_id") vaccinationId: String
    ): Response<Map<String, Any>>

    @GET("immunizations/analytics")
    suspend fun getImmunizationAnalytics(
        @Query("village") village: String? = null
    ): Response<ImmunizationAnalyticsResponse>

    // --- HOME VISITS ---
    @GET("home-visits/{workerId}")
    suspend fun getHomeVisits(
        @Path("workerId") workerId: String,
        @Query("village") village: String? = null
    ): Response<List<HomeVisitRecord>>

    @POST("home-visits")
    suspend fun createHomeVisit(
        @Body req: HomeVisitRequest
    ): Response<HomeVisitRecord>

    @PUT("home-visits/{visit_id}")
    suspend fun updateHomeVisit(
        @Path("visit_id") visitId: String,
        @Body request: Map<String, Any?>
    ): Response<Map<String, Any>>

    @DELETE("home-visits/{visit_id}")
    suspend fun deleteHomeVisit(
        @Path("visit_id") visitId: String
    ): Response<Map<String, Any>>

    // --- AI RISK ---
    @POST("predict-risk")
    suspend fun predictRisk(
        @Body req: RiskPredictRequest
    ): Response<RiskPredictResponse>

    @GET("risk-predictions/{workerId}")
    suspend fun getRiskPredictions(
        @Path("workerId") workerId: String,
        @Query("village") village: String? = null
    ): Response<List<RiskRecord>>

    @DELETE("delete-risk-prediction/{record_id}")
    suspend fun deleteRiskPrediction(
        @Path("record_id") recordId: String
    ): Response<Map<String, Any>>

    // --- PROFILE & SETTINGS ---
    @GET("api/profile")
    suspend fun getWorkerProfile(
        @Query("worker_id") workerId: String
    ): Response<Map<String, Any>>

    @PUT("update-profile")
    suspend fun updateProfile(
        @Body request: UpdateProfileRequest
    ): Response<Map<String, Any>>

    @Multipart
    @POST("api/profile/upload-photo")
    suspend fun uploadProfilePhotoMultipart(
        @Part("workerId") workerId: okhttp3.RequestBody,
        @Part file: okhttp3.MultipartBody.Part
    ): Response<Map<String, Any>>

    @POST("api/profile/upload-photo")
    suspend fun uploadProfilePhotoJson(
        @Body data: Map<String, String>
    ): Response<Map<String, Any>>

    @DELETE("api/profile/photo")
    suspend fun deleteProfilePhoto(
        @Query("worker_id") workerId: String? = null
    ): Response<Map<String, Any>>

    @POST("change-password")
    suspend fun changePassword(
        @Body data: Map<String, String>
    ): Response<Map<String, Any>>

    // --- TELEMEDICINE & CONSULTATIONS ---
    @GET("consultations/patient/{patient_id}")
    suspend fun getPatientConsultations(
        @Path("patient_id") patientId: String
    ): Response<List<ConsultationRecord>>

    @POST("consultations")
    suspend fun addConsultation(
        @Body request: AddConsultationRequest
    ): Response<Map<String, Any>>

    @PUT("consultations/{consultation_id}")
    suspend fun updateConsultation(
        @Path("consultation_id") consultationId: String,
        @Body request: UpdateConsultationRequest
    ): Response<Map<String, Any>>

    @DELETE("consultations/{consultation_id}")
    suspend fun deleteConsultation(
        @Path("consultation_id") consultationId: String
    ): Response<Map<String, Any>>

    @GET("telemedicine/consultations")
    suspend fun getConsultations(
        @Query("worker_id") workerId: String? = null,
        @Query("village") village: String? = null
    ): Response<List<Map<String, Any>>>

    // --- REPORTS & ANALYTICS MASTER DATA ---
    @GET("reports-master-data/{workerId}")
    suspend fun getReportsMasterData(
        @Path("workerId") workerId: String,
        @Query("village") village: String? = null
    ): Response<com.google.gson.JsonObject>

    @GET("reports-master-data")
    suspend fun getReportsMasterDataAll(
        @Query("village") village: String? = null
    ): Response<com.google.gson.JsonObject>

    @Streaming
    @GET("reports/pdf")
    suspend fun downloadPdfReport(
        @Query("worker_id") workerId: String? = null,
        @Query("village") village: String? = null
    ): Response<okhttp3.ResponseBody>

    @Streaming
    @GET("reports/excel")
    suspend fun downloadExcelReport(
        @Query("worker_id") workerId: String? = null,
        @Query("village") village: String? = null
    ): Response<okhttp3.ResponseBody>

    @Streaming
    @GET("reports/csv")
    suspend fun downloadCsvReport(
        @Query("worker_id") workerId: String? = null,
        @Query("village") village: String? = null
    ): Response<okhttp3.ResponseBody>

    // --- ADMIN ---
    @GET("admin/workers")
    suspend fun getAdminWorkers(): Response<List<Map<String, Any>>>

    @GET("admin/patients")
    suspend fun getAdminPatients(
        @Query("search") search: String? = null,
        @Query("village") village: String? = null
    ): Response<Map<String, Any>>

    @PUT("admin/workers/{worker_id}")
    suspend fun updateWorkerAssignedVillages(
        @Path("worker_id") workerId: String,
        @Body body: Map<String, Any>
    ): Response<Map<String, Any>>

    companion object {
        fun create(
            baseUrl: String = ApiConfig.BASE_URL,
            tokenManager: TokenManager? = null
        ): ApiService {
            val apiLoggingInterceptor = okhttp3.Interceptor { chain ->
                val request = chain.request()
                android.util.Log.d("AshaApiClient", "--> API BASE URL: $baseUrl")
                android.util.Log.d("AshaApiClient", "--> REQUEST URL: ${request.url}")
                val response = try {
                    chain.proceed(request)
                } catch (e: Exception) {
                    android.util.Log.e("AshaApiClient", "<-- HTTP REQUEST FAILED: ${request.url} - Error: ${e.localizedMessage}")
                    throw e
                }
                android.util.Log.d("AshaApiClient", "<-- HTTP STATUS CODE: ${response.code} [${request.url}]")
                response
            }

            val clientBuilder = OkHttpClient.Builder()
                .addInterceptor(apiLoggingInterceptor)
                .connectTimeout(3, TimeUnit.SECONDS)
                .readTimeout(15, TimeUnit.SECONDS)

            if (tokenManager != null) {
                clientBuilder.addInterceptor(AuthInterceptor(tokenManager))
            }

            val client = clientBuilder.build()

            val sanitizedBaseUrl = if (baseUrl.endsWith("/")) baseUrl else "$baseUrl/"

            return Retrofit.Builder()
                .baseUrl(sanitizedBaseUrl)
                .client(client)
                .addConverterFactory(GsonConverterFactory.create())
                .build()
                .create(ApiService::class.java)
        }
    }
}
