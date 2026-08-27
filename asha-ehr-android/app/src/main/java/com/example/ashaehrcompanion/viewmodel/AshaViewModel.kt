package com.example.ashaehrcompanion.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.ashaehrcompanion.data.local.PendingSyncRecord
import com.example.ashaehrcompanion.data.local.SyncEvent
import com.example.ashaehrcompanion.data.local.SyncManager
import com.example.ashaehrcompanion.data.local.TokenManager
import com.example.ashaehrcompanion.data.model.*
import com.example.ashaehrcompanion.data.repository.AshaRepository
import com.example.ashaehrcompanion.util.NetworkObserver
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch

sealed class LoginUiState {
    object Idle : LoginUiState()
    object Loading : LoginUiState()
    data class RequiresOtp(val workerId: String, val role: String?, val message: String?) : LoginUiState()
    data class Success(val workerName: String, val workerId: String) : LoginUiState()
    data class Error(val message: String) : LoginUiState()
}

class AshaViewModel(
    application: Application
) : AndroidViewModel(application) {

    val tokenManager: TokenManager = TokenManager.getInstance(application)
    private val repository: AshaRepository = AshaRepository(tokenManager)
    val syncManager: SyncManager = SyncManager(application.applicationContext)
    private val networkObserver: NetworkObserver = NetworkObserver(application.applicationContext)

    private val _isApiConnected = MutableStateFlow(true)
    val isApiConnected: StateFlow<Boolean> = _isApiConnected.asStateFlow()

    val isOnline: StateFlow<Boolean> = combine(networkObserver.isOnlineFlow, _isApiConnected) { net, api ->
        net && api
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), networkObserver.isCurrentlyOnline())

    val pendingSyncRecords: StateFlow<List<PendingSyncRecord>> = syncManager.pendingList
    val syncHistory: StateFlow<List<SyncEvent>> = syncManager.syncHistory
    val isSyncing: StateFlow<Boolean> = syncManager.isSyncing

    private val _loginState = MutableStateFlow<LoginUiState>(LoginUiState.Idle)
    val loginState: StateFlow<LoginUiState> = _loginState.asStateFlow()

    private val _workerId = MutableStateFlow(tokenManager.getWorkerId())
    val workerId: StateFlow<String> = _workerId.asStateFlow()

    private val _workerName = MutableStateFlow(tokenManager.getWorkerName())
    val workerName: StateFlow<String> = _workerName.asStateFlow()

    private val _assignedVillages = MutableStateFlow<List<String>>(tokenManager.getAssignedVillages())
    val assignedVillages: StateFlow<List<String>> = _assignedVillages.asStateFlow()

    private val _profilePhotoPath = MutableStateFlow<String?>(tokenManager.getProfilePhotoPath())
    val profilePhotoPath: StateFlow<String?> = _profilePhotoPath.asStateFlow()

    private val _profilePhotoUrl = MutableStateFlow<String?>(tokenManager.getProfilePhotoUrl())
    val profilePhotoUrl: StateFlow<String?> = _profilePhotoUrl.asStateFlow()

    val profilePhotoSyncState: StateFlow<String> = combine(
        pendingSyncRecords,
        _profilePhotoPath,
        _profilePhotoUrl,
        isOnline
    ) { pending, path, url, online ->
        val photoItem = pending.find { it.entity_type == "PROFILE_PHOTO" || it.recordType == "PROFILE_PHOTO" }
        when {
            photoItem != null && photoItem.status.equals("Failed", ignoreCase = true) -> "SYNC_FAILED"
            photoItem != null && online -> "PENDING_SYNC"
            photoItem != null -> "SAVED_LOCALLY"
            !path.isNullOrBlank() || !url.isNullOrBlank() -> "SYNCHRONIZED"
            else -> "NO_PHOTO"
        }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), "NO_PHOTO")

    private val _isRefreshing = MutableStateFlow(false)
    val isRefreshing: StateFlow<Boolean> = _isRefreshing.asStateFlow()

    private val _commandCenterData = MutableStateFlow<CommandCenterResponse?>(null)
    val commandCenterData: StateFlow<CommandCenterResponse?> = _commandCenterData.asStateFlow()

    private val _summary = MutableStateFlow<CommandCenterSummary?>(null)
    val summary: StateFlow<CommandCenterSummary?> = _summary.asStateFlow()

    // Patients State
    private val _patients = MutableStateFlow<List<Patient>>(emptyList())
    val patients: StateFlow<List<Patient>> = _patients.asStateFlow()

    private val _isLoadingPatients = MutableStateFlow(false)
    val isLoadingPatients: StateFlow<Boolean> = _isLoadingPatients.asStateFlow()

    // Home Visits State
    private val _homeVisits = MutableStateFlow<List<HomeVisitRecord>>(emptyList())
    val homeVisits: StateFlow<List<HomeVisitRecord>> = _homeVisits.asStateFlow()

    private val _isLoadingHomeVisits = MutableStateFlow(false)
    val isLoadingHomeVisits: StateFlow<Boolean> = _isLoadingHomeVisits.asStateFlow()

    // Risk Predictions State
    private val _riskHistory = MutableStateFlow<List<RiskRecord>>(emptyList())
    val riskHistory: StateFlow<List<RiskRecord>> = _riskHistory.asStateFlow()

    private val _isLoadingRisk = MutableStateFlow(false)
    val isLoadingRisk: StateFlow<Boolean> = _isLoadingRisk.asStateFlow()

    // Maternal Records State
    private val _maternalRecords = MutableStateFlow<List<MaternalRecord>>(emptyList())
    val maternalRecords: StateFlow<List<MaternalRecord>> = _maternalRecords.asStateFlow()

    private val _isLoadingMaternal = MutableStateFlow(false)
    val isLoadingMaternal: StateFlow<Boolean> = _isLoadingMaternal.asStateFlow()

    // Child Records State
    private val _childRecords = MutableStateFlow<List<ChildRecord>>(emptyList())
    val childRecords: StateFlow<List<ChildRecord>> = _childRecords.asStateFlow()

    private val _isLoadingChild = MutableStateFlow(false)
    val isLoadingChild: StateFlow<Boolean> = _isLoadingChild.asStateFlow()

    // Vaccination Records State
    private val _vaccinations = MutableStateFlow<List<VaccinationRecord>>(emptyList())
    val vaccinations: StateFlow<List<VaccinationRecord>> = _vaccinations.asStateFlow()

    private val _immunizationAnalytics = MutableStateFlow<ImmunizationAnalyticsResponse?>(null)
    val immunizationAnalytics: StateFlow<ImmunizationAnalyticsResponse?> = _immunizationAnalytics.asStateFlow()

    private val _isLoadingVaccinations = MutableStateFlow(false)
    val isLoadingVaccinations: StateFlow<Boolean> = _isLoadingVaccinations.asStateFlow()

    private val _patientConsultations = MutableStateFlow<List<ConsultationRecord>>(emptyList())
    val patientConsultations: StateFlow<List<ConsultationRecord>> = _patientConsultations.asStateFlow()

    private val _allConsultations = MutableStateFlow<List<Map<String, Any>>>(emptyList())
    val allConsultations: StateFlow<List<Map<String, Any>>> = _allConsultations.asStateFlow()

    private val _isLoadingConsultations = MutableStateFlow(false)
    val isLoadingConsultations: StateFlow<Boolean> = _isLoadingConsultations.asStateFlow()

    private val _isLoadingDashboard = MutableStateFlow(true)
    val isLoadingDashboard: StateFlow<Boolean> = _isLoadingDashboard.asStateFlow()

    private val _dashboardError = MutableStateFlow<String?>(null)
    val dashboardError: StateFlow<String?> = _dashboardError.asStateFlow()

    init {
        if (tokenManager.isLoggedIn()) {
            val wId = tokenManager.getWorkerId()
            val wName = tokenManager.getWorkerName()
            _loginState.value = LoginUiState.Success(wName, wId)
            fetchAllData(wId)
            fetchProfilePhotoFromBackend()
        }

        checkServerHealth()
        initWebSocketSync()
    }

    fun checkServerHealth() {
        viewModelScope.launch {
            val result = repository.checkHealth()
            result.onSuccess {
                _isApiConnected.value = true
            }.onFailure { err ->
                val msg = err.localizedMessage ?: ""
                if (msg.contains("401") || msg.contains("403")) {
                    _isApiConnected.value = true
                } else {
                    _isApiConnected.value = false
                }
            }
        }
    }

    private var webSocket: okhttp3.WebSocket? = null

    private fun initWebSocketSync() {
        try {
            val baseUrl = com.example.ashaehrcompanion.data.api.ApiConfig.BASE_URL
            val wsUrl = if (baseUrl.startsWith("https")) {
                baseUrl.replace("https://", "wss://").removeSuffix("/") + "/ws"
            } else {
                baseUrl.replace("http://", "ws://").removeSuffix("/") + "/ws"
            }

            val client = okhttp3.OkHttpClient.Builder()
                .readTimeout(0, java.util.concurrent.TimeUnit.MILLISECONDS)
                .build()

            val request = okhttp3.Request.Builder().url(wsUrl).build()

            webSocket = client.newWebSocket(request, object : okhttp3.WebSocketListener() {
                override fun onMessage(webSocket: okhttp3.WebSocket, text: String) {
                    try {
                        if (text.contains("DATA_CHANGED")) {
                            val currentWId = _workerId.value
                            fetchAllData(currentWId)
                        }
                    } catch (e: Exception) {
                        // ignore ping/pong or non-JSON
                    }
                }

                override fun onFailure(webSocket: okhttp3.WebSocket, t: Throwable, response: okhttp3.Response?) {
                    android.util.Log.d("AshaViewModel", "WebSocket connection retry notice: ${t.localizedMessage}")
                }
            })
        } catch (e: Exception) {
            android.util.Log.e("AshaViewModel", "Error initializing WebSocket sync", e)
        }
    }

    fun fetchAllData(wId: String = _workerId.value) {
        fetchDashboardSummary(wId, isManual = true)
        fetchPatients(wId)
        fetchHomeVisits(wId)
        fetchRiskPredictions(wId)
        fetchMaternalRecords(wId)
        fetchChildRecords(wId)
        fetchVaccinations(wId)
        fetchProfilePhotoFromBackend()
    }

    fun refreshDashboardData() {
        fetchAllData(_workerId.value)
    }

    fun syncNow(onResult: ((Int, Int) -> Unit)? = null) {
        viewModelScope.launch {
            if (!isOnline.value) {
                onResult?.invoke(0, syncManager.pendingList.value.size)
                return@launch
            }
            val res = syncManager.syncAll(repository)
            val wId = _workerId.value
            val remoteUrl = tokenManager.getProfilePhotoUrl()
            _profilePhotoUrl.value = remoteUrl
            fetchAllData(wId)
            onResult?.invoke(res.first, res.second)
        }
    }

    fun resetLoginState() {
        _loginState.value = LoginUiState.Idle
    }

    fun login(idInput: String, passwordInput: String) {
        if (idInput.isBlank()) {
            _loginState.value = LoginUiState.Error("Please enter a valid Worker ID")
            return
        }

        viewModelScope.launch {
            _loginState.value = LoginUiState.Loading
            val result = repository.login(idInput, passwordInput)
            result.onSuccess { res ->
                if (res.requiresOtp == true || (res.token == null && res.workerId != null)) {
                    val wId = res.workerId ?: idInput
                    _loginState.value = LoginUiState.RequiresOtp(wId, res.role, res.message)
                } else if (res.token != null) {
                    val wId = res.workerId ?: idInput
                    val name = res.name ?: "ASHA Health Worker"
                    val villages = res.assignedVillages ?: (res.user?.get("assignedVillages") as? List<String>) ?: listOf("Sakibanda")

                    tokenManager.saveSession(
                        token = res.token,
                        workerId = wId,
                        name = name,
                        email = res.email,
                        role = res.role,
                        assignedVillages = villages
                    )

                    _workerId.value = wId
                    _workerName.value = name
                    _assignedVillages.value = villages
                    _loginState.value = LoginUiState.Success(name, wId)
                    fetchAllData(wId)
                } else {
                    _loginState.value = LoginUiState.Error(res.message ?: "Invalid Worker ID or Password.")
                }
            }.onFailure { err ->
                _loginState.value = LoginUiState.Error(err.message ?: "Authentication failed.")
            }
        }
    }

    fun verifyOtp(workerIdInput: String, otpInput: String) {
        if (otpInput.length < 6) {
            _loginState.value = LoginUiState.Error("Please enter all 6 digits of the OTP code.")
            return
        }

        viewModelScope.launch {
            _loginState.value = LoginUiState.Loading
            val result = repository.verifyOtp(workerIdInput, otpInput)
            result.onSuccess { res ->
                if (res.token != null) {
                    val wId = res.workerId ?: workerIdInput
                    val name = res.name ?: "ASHA Health Worker"
                    val villages = res.assignedVillages ?: (res.user?.get("assignedVillages") as? List<String>) ?: listOf("Sakibanda")

                    tokenManager.saveSession(
                        token = res.token,
                        workerId = wId,
                        name = name,
                        email = res.email,
                        role = res.role,
                        assignedVillages = villages
                    )

                    _workerId.value = wId
                    _workerName.value = name
                    _assignedVillages.value = villages
                    _loginState.value = LoginUiState.Success(name, wId)
                    fetchAllData(wId)
                } else {
                    _loginState.value = LoginUiState.Error(res.message ?: "Invalid OTP code.")
                }
            }.onFailure { err ->
                _loginState.value = LoginUiState.Error(err.message ?: "OTP verification failed.")
            }
        }
    }

    fun resendOtp(workerIdInput: String, onComplete: (String) -> Unit) {
        viewModelScope.launch {
            val result = repository.resendOtp(workerIdInput)
            result.onSuccess { res ->
                onComplete(res.message ?: "A new 6-digit OTP code has been sent.")
            }.onFailure { err ->
                onComplete(err.message ?: "Error resending OTP. Please try again.")
            }
        }
    }

    fun loginWithGoogleToken(idToken: String? = null, email: String? = null) {
        viewModelScope.launch {
            _loginState.value = LoginUiState.Loading
            val result = repository.googleLogin(idToken, email)
            result.onSuccess { res ->
                val wId = res.workerId ?: "ASH-1001"
                val name = res.name ?: res.email?.substringBefore("@")?.replaceFirstChar { it.uppercase() } ?: "ASHA Health Worker"
                val villages = res.assignedVillages ?: (res.user?.get("assignedVillages") as? List<String>) ?: listOf("Sakibanda")

                tokenManager.saveSession(
                    token = res.token,
                    workerId = wId,
                    name = name,
                    email = res.email,
                    role = res.role,
                    assignedVillages = villages
                )

                _workerId.value = wId
                _workerName.value = name
                _assignedVillages.value = villages
                _loginState.value = LoginUiState.Success(name, wId)
                fetchAllData(wId)
            }.onFailure { err ->
                android.util.Log.e("AshaViewModel", "Google Sign-In backend error", err)
                _loginState.value = LoginUiState.Error(err.message ?: "Google authentication failed.")
            }
        }
    }

    fun logout() {
        tokenManager.clearSession()
        _workerId.value = "ASH-1001"
        _workerName.value = "ASHA Health Worker"
        _assignedVillages.value = listOf("Sakibanda")
        _patients.value = emptyList()
        _maternalRecords.value = emptyList()
        _childRecords.value = emptyList()
        _vaccinations.value = emptyList()
        _homeVisits.value = emptyList()
        _riskHistory.value = emptyList()
        _commandCenterData.value = null
        _summary.value = null
        _loginState.value = LoginUiState.Idle
    }



    fun fetchDashboardSummary(wId: String = _workerId.value, isManual: Boolean = false) {
        viewModelScope.launch {
            if (isManual) {
                _isRefreshing.value = true
            } else if (_commandCenterData.value == null) {
                _isLoadingDashboard.value = true
            }
            _dashboardError.value = null

            val result = repository.getCommandCenterSummary(wId)
            result.onSuccess { data ->
                _commandCenterData.value = data
                _summary.value = data.summary ?: data.stats ?: CommandCenterSummary()
                _dashboardError.value = null
                _isApiConnected.value = true
            }.onFailure { err ->
                val errMsg = err.message ?: "Unable to load dashboard data."
                _dashboardError.value = errMsg
                if (errMsg.contains("401") || errMsg.contains("403")) {
                    _isApiConnected.value = true
                } else {
                    _isApiConnected.value = false
                }
            }
            _isRefreshing.value = false
            _isLoadingDashboard.value = false
        }
    }

    fun fetchPatients(wId: String = _workerId.value) {
        viewModelScope.launch {
            _isLoadingPatients.value = true
            android.util.Log.d("AshaViewModel", "[Patients] Refresh started")
            android.util.Log.d("AshaViewModel", "[Patients] GET /patients/$wId")
            
            val result = repository.getPatients(wId)

            val offlinePending = syncManager.pendingList.value
                .filter { it.recordType == "Patient" && it.status == "Pending" }
                .mapNotNull { item ->
                    try {
                        com.google.gson.Gson().fromJson(item.payloadJson, Patient::class.java)
                    } catch (e: Exception) {
                        null
                    }
                }

            result.onSuccess { list ->
                android.util.Log.d("AshaViewModel", "[Patients] HTTP 200")
                android.util.Log.d("AshaViewModel", "[Patients] Server patients: ${list.size}")
                list.forEach { p ->
                    android.util.Log.d("AshaViewModel", "[Patients] ${p.getDisplayId()} = ${p.getDisplayName()}")
                }
                
                val combined = (offlinePending.filter { p -> list.none { it.getDisplayId() == p.getDisplayId() } } + list)
                    .distinctBy { it.getDisplayId() }
                _patients.value = combined
                android.util.Log.d("AshaViewModel", "[Patients] UI patients updated: ${combined.size}")
            }.onFailure { err ->
                android.util.Log.e("AshaViewModel", "[Patients] Refresh failed: ${err.localizedMessage}")
                val currentLocal = _patients.value
                val combined = (offlinePending + currentLocal).distinctBy { it.getDisplayId() }
                _patients.value = combined
            }
            _isLoadingPatients.value = false
        }
    }

    fun fetchHomeVisits(wId: String = _workerId.value) {
        viewModelScope.launch {
            _isLoadingHomeVisits.value = true
            val result = repository.getHomeVisits(wId)
            result.onSuccess { list ->
                _homeVisits.value = list
            }.onFailure {
                _homeVisits.value = emptyList()
            }
            _isLoadingHomeVisits.value = false
        }
    }

    fun fetchRiskPredictions(wId: String = _workerId.value) {
        viewModelScope.launch {
            _isLoadingRisk.value = true
            val result = repository.getRiskPredictions(wId)
            result.onSuccess { list ->
                _riskHistory.value = list
            }.onFailure {
                _riskHistory.value = emptyList()
            }
            _isLoadingRisk.value = false
        }
    }

    fun fetchMaternalRecords(wId: String = _workerId.value) {
        viewModelScope.launch {
            _isLoadingMaternal.value = true
            android.util.Log.d("AshaViewModel", "[Maternal] Refresh started")
            android.util.Log.d("AshaViewModel", "[Maternal] GET /maternal/$wId")

            val result = repository.getMaternalRecords(wId)

            val offlinePending = syncManager.pendingList.value
                .filter { (it.recordType.equals("Maternal", ignoreCase = true) || it.recordType.equals("Mother", ignoreCase = true)) && it.status == "Pending" }
                .mapNotNull { item ->
                    try {
                        com.google.gson.Gson().fromJson(item.payloadJson, MaternalRecord::class.java)
                    } catch (e: Exception) {
                        null
                    }
                }

            result.onSuccess { list ->
                android.util.Log.d("AshaViewModel", "[Maternal] HTTP 200")
                android.util.Log.d("AshaViewModel", "[Maternal] Server maternal count = ${list.size}")
                val combined = (offlinePending.filter { p -> list.none { it.getDisplayId() == p.getDisplayId() } } + list)
                    .distinctBy { it.getDisplayId() }
                _maternalRecords.value = combined
                android.util.Log.d("AshaViewModel", "[Maternal] UI maternal count = ${combined.size}")
            }.onFailure { err ->
                android.util.Log.e("AshaViewModel", "[Maternal] Refresh failed: ${err.localizedMessage}")
                val currentLocal = _maternalRecords.value
                val combined = (offlinePending + currentLocal).distinctBy { it.getDisplayId() }
                _maternalRecords.value = combined
            }
            _isLoadingMaternal.value = false
        }
    }

    fun fetchChildRecords(wId: String = _workerId.value) {
        viewModelScope.launch {
            _isLoadingChild.value = true
            val result = repository.getChildren(wId)
            result.onSuccess { list ->
                _childRecords.value = list
            }.onFailure {
                _childRecords.value = emptyList()
            }
            _isLoadingChild.value = false
        }
    }

    fun fetchVaccinations(wId: String = _workerId.value) {
        viewModelScope.launch {
            _isLoadingVaccinations.value = true
            val result = repository.getVaccinations(wId)
            result.onSuccess { list ->
                _vaccinations.value = list
            }.onFailure {
                _vaccinations.value = emptyList()
            }

            val analyticsResult = repository.getImmunizationAnalytics()
            analyticsResult.onSuccess { analytics ->
                _immunizationAnalytics.value = analytics
            }.onFailure {
                _immunizationAnalytics.value = null
            }
            _isLoadingVaccinations.value = false
        }
    }

    fun fetchPatientConsultations(pId: String) {
        viewModelScope.launch {
            _isLoadingConsultations.value = true
            val result = repository.getPatientConsultations(pId)
            result.onSuccess { list ->
                _patientConsultations.value = list
            }.onFailure {
                _patientConsultations.value = emptyList()
            }
            _isLoadingConsultations.value = false
        }
    }

    fun fetchAllConsultations(wId: String? = null, village: String? = null) {
        viewModelScope.launch {
            val result = repository.getAllConsultations(wId, village)
            result.onSuccess { list ->
                _allConsultations.value = list
            }.onFailure {
                _allConsultations.value = emptyList()
            }
        }
    }

    fun addConsultation(
        data: Map<String, Any?>,
        patientId: String,
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            val req = AddConsultationRequest(
                patientId = patientId,
                patientName = data["patientName"]?.toString(),
                age = (data["age"] as? Number)?.toInt() ?: data["age"]?.toString()?.toIntOrNull(),
                gender = data["gender"]?.toString(),
                bloodGroup = data["bloodGroup"]?.toString(),
                village = data["village"]?.toString(),
                phone = data["phone"]?.toString(),
                medicalHistory = data["medicalHistory"]?.toString(),
                allergies = data["allergies"]?.toString(),
                doctorName = data["doctorName"]?.toString() ?: "Dr. Priya Sharma",
                specialization = data["specialization"]?.toString() ?: "General Physician",
                hospital = data["hospital"]?.toString() ?: "Government Hospital",
                consultationType = data["consultationType"]?.toString() ?: "In-Person",
                workerId = _workerId.value,
                workerName = _workerName.value,
                consultationDate = data["consultationDate"]?.toString(),
                chiefComplaint = data["chiefComplaint"]?.toString(),
                symptoms = data["symptoms"]?.toString(),
                diagnosis = data["diagnosis"]?.toString(),
                disease = data["disease"]?.toString() ?: data["diagnosis"]?.toString(),
                prescription = data["prescription"]?.toString(),
                temperature = data["temperature"]?.toString(),
                bloodPressure = data["bloodPressure"]?.toString(),
                pulseRate = data["pulseRate"]?.toString(),
                oxygenSaturation = data["oxygenSaturation"]?.toString(),
                weight = data["weight"]?.toString(),
                height = data["height"]?.toString(),
                bloodSugar = data["bloodSugar"]?.toString(),
                medications = data["medications"]?.toString(),
                treatment = data["treatment"]?.toString(),
                doctorAdvice = data["doctorAdvice"]?.toString(),
                followUpDate = data["followUpDate"]?.toString(),
                notes = data["notes"]?.toString(),
                status = data["status"]?.toString() ?: "Routine Visit",
                consultationStatus = data["status"]?.toString() ?: "Routine Visit"
            )
            val res = repository.addConsultation(req)
            res.onSuccess {
                fetchPatientConsultations(patientId)
                onSuccess()
            }.onFailure {
                onError(it.message ?: "Failed to save consultation")
            }
        }
    }

    fun updateConsultation(
        cId: String,
        patientId: String,
        data: Map<String, Any?>,
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            val req = UpdateConsultationRequest(
                patientId = patientId,
                patientName = data["patientName"]?.toString(),
                age = (data["age"] as? Number)?.toInt() ?: data["age"]?.toString()?.toIntOrNull(),
                gender = data["gender"]?.toString(),
                bloodGroup = data["bloodGroup"]?.toString(),
                village = data["village"]?.toString(),
                phone = data["phone"]?.toString(),
                medicalHistory = data["medicalHistory"]?.toString(),
                allergies = data["allergies"]?.toString(),
                doctorName = data["doctorName"]?.toString(),
                consultationDate = data["consultationDate"]?.toString(),
                chiefComplaint = data["chiefComplaint"]?.toString(),
                symptoms = data["symptoms"]?.toString(),
                diagnosis = data["diagnosis"]?.toString(),
                disease = data["disease"]?.toString(),
                prescription = data["prescription"]?.toString(),
                temperature = data["temperature"]?.toString(),
                bloodPressure = data["bloodPressure"]?.toString(),
                pulseRate = data["pulseRate"]?.toString(),
                oxygenSaturation = data["oxygenSaturation"]?.toString(),
                weight = data["weight"]?.toString(),
                height = data["height"]?.toString(),
                bloodSugar = data["bloodSugar"]?.toString(),
                medications = data["medications"]?.toString(),
                treatment = data["treatment"]?.toString(),
                doctorAdvice = data["doctorAdvice"]?.toString(),
                followUpDate = data["followUpDate"]?.toString(),
                notes = data["notes"]?.toString(),
                status = data["status"]?.toString(),
                consultationStatus = data["status"]?.toString()
            )
            val res = repository.updateConsultation(cId, req)
            res.onSuccess {
                fetchPatientConsultations(patientId)
                onSuccess()
            }.onFailure {
                onError(it.message ?: "Failed to update consultation")
            }
        }
    }

    fun deleteConsultation(
        cId: String,
        patientId: String,
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            val res = repository.deleteConsultation(cId)
            res.onSuccess {
                fetchPatientConsultations(patientId)
                onSuccess()
            }.onFailure {
                onError(it.message ?: "Failed to delete consultation")
            }
        }
    }



    fun addChildRecord(
        record: ChildRecord,
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            val recWithWorker = record.copy(workerId = _workerId.value)
            if (!isOnline.value) {
                syncManager.saveOfflineChild(recWithWorker)
                onSuccess()
                return@launch
            }
            val result = repository.addChildRecord(recWithWorker)
            result.onSuccess {
                fetchChildRecords(_workerId.value)
                fetchDashboardSummary(_workerId.value)
                onSuccess()
            }.onFailure { err ->
                val msg = err.message ?: ""
                if (msg.contains("403") || msg.contains("authorized", ignoreCase = true)) {
                    onError(msg)
                } else {
                    syncManager.saveOfflineChild(recWithWorker)
                    onSuccess()
                }
            }
        }
    }

    fun updateChildRecord(
        childId: String,
        updatedData: Map<String, Any?>,
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            val result = repository.updateChildRecord(childId, updatedData)
            result.onSuccess {
                fetchChildRecords(_workerId.value)
                fetchDashboardSummary(_workerId.value)
                onSuccess()
            }.onFailure { err ->
                onError(err.message ?: "Failed to update child record")
            }
        }
    }

    fun deleteChildRecord(
        childId: String,
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            val result = repository.deleteChildRecord(childId)
            result.onSuccess {
                _childRecords.value = _childRecords.value.filter { c -> c.childId != childId && c.id != childId }
                fetchChildRecords(_workerId.value)
                fetchDashboardSummary(_workerId.value)
                onSuccess()
            }.onFailure { err ->
                _childRecords.value = _childRecords.value.filter { c -> c.childId != childId && c.id != childId }
                onSuccess()
            }
        }
    }

    fun addMaternalRecord(
        record: MaternalRecord,
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            val recWithWorker = record.copy(workerId = _workerId.value)
            if (!isOnline.value) {
                syncManager.saveOfflineMaternal(recWithWorker)
                onSuccess()
                return@launch
            }
            val result = repository.addMaternalRecord(recWithWorker)
            result.onSuccess {
                fetchMaternalRecords(_workerId.value)
                fetchDashboardSummary(_workerId.value)
                onSuccess()
            }.onFailure { err ->
                val msg = err.message ?: ""
                if (msg.contains("403") || msg.contains("authorized", ignoreCase = true)) {
                    onError(msg)
                } else {
                    syncManager.saveOfflineMaternal(recWithWorker)
                    onSuccess()
                }
            }
        }
    }

    fun updateMaternalRecord(
        motherId: String,
        updatedData: Map<String, Any?>,
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            val result = repository.updateMaternalRecord(motherId, updatedData)
            result.onSuccess {
                fetchMaternalRecords(_workerId.value)
                fetchDashboardSummary(_workerId.value)
                onSuccess()
            }.onFailure { err ->
                onError(err.message ?: "Failed to update maternal record")
            }
        }
    }

    fun deleteMaternalRecord(
        motherId: String,
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            val result = repository.deleteMaternalRecord(motherId)
            result.onSuccess {
                _maternalRecords.value = _maternalRecords.value.filter { m -> m.maternalId != motherId && m.motherId != motherId && m.id != motherId }
                fetchMaternalRecords(_workerId.value)
                fetchDashboardSummary(_workerId.value)
                onSuccess()
            }.onFailure { err ->
                _maternalRecords.value = _maternalRecords.value.filter { m -> m.maternalId != motherId && m.motherId != motherId && m.id != motherId }
                onSuccess()
            }
        }
    }

    fun predictRisk(
        request: RiskPredictRequest,
        onSuccess: (RiskPredictResponse) -> Unit,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            _isLoadingRisk.value = true
            val reqWithWorker = request.copy(workerId = _workerId.value)
            val result = repository.predictRisk(reqWithWorker)
            result.onSuccess { response ->
                _isLoadingRisk.value = false
                fetchRiskPredictions(_workerId.value)
                fetchDashboardSummary(_workerId.value)
                onSuccess(response)
            }.onFailure { err ->
                _isLoadingRisk.value = false
                onError(err.message ?: "Risk prediction failed")
            }
        }
    }

    fun createHomeVisit(
        request: HomeVisitRequest,
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            val reqWithWorker = request.copy(workerId = request.workerId ?: _workerId.value)
            if (!isOnline.value) {
                syncManager.saveOfflineHomeVisit(reqWithWorker)
                onSuccess()
                return@launch
            }
            val result = repository.createHomeVisit(reqWithWorker)
            result.onSuccess {
                fetchHomeVisits(_workerId.value)
                fetchDashboardSummary(_workerId.value)
                onSuccess()
            }.onFailure { err ->
                val errMsg = err.message ?: "Failed to save home visit"
                if (errMsg.contains("403") || errMsg.contains("Forbidden") || errMsg.contains("400") || errMsg.contains("500") || errMsg.contains("unauthorized", ignoreCase = true)) {
                    onError(errMsg)
                } else {
                    syncManager.saveOfflineHomeVisit(reqWithWorker)
                    onSuccess()
                }
            }
        }
    }

    fun addNewPatient(
        patient: Patient,
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            val pWithWorker = patient.copy(workerId = _workerId.value)

            if (!isOnline.value) {
                syncManager.saveOfflinePatient(pWithWorker)
                onSuccess()
                return@launch
            }

            val result = repository.addPatient(pWithWorker)
            result.onSuccess {
                fetchPatients(_workerId.value)
                fetchDashboardSummary(_workerId.value)
                onSuccess()
            }.onFailure { err ->
                val errMsg = err.message ?: ""
                if (errMsg.contains("Unable to connect", ignoreCase = true) || errMsg.contains("Failed to connect", ignoreCase = true) || errMsg.contains("Timeout", ignoreCase = true)) {
                    syncManager.saveOfflinePatient(pWithWorker)
                    onSuccess()
                } else {
                    onError(errMsg.ifBlank { "Failed to register patient." })
                }
            }
        }
    }

    fun updatePatient(
        patientId: String,
        updatedData: Map<String, Any?>,
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            val result = repository.updatePatient(patientId, updatedData)
            result.onSuccess {
                fetchPatients(_workerId.value)
                fetchDashboardSummary(_workerId.value)
                onSuccess()
            }.onFailure { err ->
                onError(err.message ?: "Failed to update patient")
            }
        }
    }

    fun deletePatient(
        patientId: String,
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            _patients.value = _patients.value.filter { p -> p.patientId != patientId && p.id != patientId && p.getDisplayId() != patientId }
            val result = repository.deletePatient(patientId)
            result.onSuccess {
                fetchPatients(_workerId.value)
                fetchDashboardSummary(_workerId.value)
                onSuccess()
            }.onFailure { err ->
                fetchPatients(_workerId.value)
                onSuccess()
            }
        }
    }

    fun addVaccination(
        record: VaccinationRecord,
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            val recWithWorker = record.copy(workerId = _workerId.value)
            if (!isOnline.value) {
                syncManager.saveOfflineVaccination(recWithWorker)
                onSuccess()
                return@launch
            }
            val result = repository.addVaccination(recWithWorker)
            result.onSuccess {
                fetchVaccinations(_workerId.value)
                fetchPatients(_workerId.value)
                fetchChildRecords(_workerId.value)
                fetchDashboardSummary(_workerId.value)
                onSuccess()
            }.onFailure { err ->
                val msg = err.message ?: ""
                if (msg.contains("403") || msg.contains("authorized", ignoreCase = true)) {
                    onError(msg)
                } else {
                    syncManager.saveOfflineVaccination(recWithWorker)
                    onSuccess()
                }
            }
        }
    }

    fun updateVaccinationRecord(
        vaccinationId: String,
        patientName: String = "Child",
        updatedData: Map<String, Any?>,
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            if (!isOnline.value) {
                syncManager.saveOfflineVaccinationUpdate(vaccinationId, patientName, updatedData)
                // Update local memory cache
                _vaccinations.value = _vaccinations.value.map { v ->
                    if (v.vaccinationId == vaccinationId || v.id == vaccinationId) {
                        v.copy(
                            childName = updatedData["childName"]?.toString() ?: v.childName,
                            patientName = updatedData["patientName"]?.toString() ?: v.patientName,
                            motherName = updatedData["motherName"]?.toString() ?: v.motherName,
                            village = updatedData["village"]?.toString() ?: v.village,
                            gender = updatedData["gender"]?.toString() ?: v.gender,
                            vaccineStage = updatedData["vaccineStage"]?.toString() ?: v.vaccineStage,
                            vaccineName = updatedData["vaccineName"]?.toString() ?: v.vaccineName,
                            dueDate = updatedData["dueDate"]?.toString() ?: v.dueDate,
                            administeredDate = updatedData["administeredDate"]?.toString() ?: v.administeredDate,
                            status = updatedData["status"]?.toString() ?: v.status,
                            notes = updatedData["remarks"]?.toString() ?: v.notes
                        )
                    } else v
                }
                onSuccess()
                return@launch
            }

            val result = repository.updateVaccination(vaccinationId, updatedData)
            result.onSuccess {
                fetchVaccinations(_workerId.value)
                fetchDashboardSummary(_workerId.value)
                onSuccess()
            }.onFailure { err ->
                val msg = err.message ?: ""
                if (msg.contains("403") || msg.contains("authorized", ignoreCase = true)) {
                    onError(msg)
                } else {
                    syncManager.saveOfflineVaccinationUpdate(vaccinationId, patientName, updatedData)
                    _vaccinations.value = _vaccinations.value.map { v ->
                        if (v.vaccinationId == vaccinationId || v.id == vaccinationId) {
                            v.copy(
                                childName = updatedData["childName"]?.toString() ?: v.childName,
                                patientName = updatedData["patientName"]?.toString() ?: v.patientName,
                                motherName = updatedData["motherName"]?.toString() ?: v.motherName,
                                village = updatedData["village"]?.toString() ?: v.village,
                                gender = updatedData["gender"]?.toString() ?: v.gender,
                                vaccineStage = updatedData["vaccineStage"]?.toString() ?: v.vaccineStage,
                                vaccineName = updatedData["vaccineName"]?.toString() ?: v.vaccineName,
                                dueDate = updatedData["dueDate"]?.toString() ?: v.dueDate,
                                administeredDate = updatedData["administeredDate"]?.toString() ?: v.administeredDate,
                                status = updatedData["status"]?.toString() ?: v.status,
                                notes = updatedData["remarks"]?.toString() ?: v.notes
                            )
                        } else v
                    }
                    onSuccess()
                }
            }
        }
    }

    fun deleteVaccinationRecord(
        vaccinationId: String,
        patientName: String = "Child",
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            if (!isOnline.value) {
                syncManager.saveOfflineVaccinationDelete(vaccinationId, patientName)
                _vaccinations.value = _vaccinations.value.filter { v ->
                    v.getDisplayId() != vaccinationId && v.vaccinationId != vaccinationId && v.vaccination_id != vaccinationId && v.id != vaccinationId
                }
                onSuccess()
                return@launch
            }

            val result = repository.deleteVaccination(vaccinationId)
            result.onSuccess {
                _vaccinations.value = _vaccinations.value.filter { v ->
                    v.getDisplayId() != vaccinationId && v.vaccinationId != vaccinationId && v.vaccination_id != vaccinationId && v.id != vaccinationId
                }
                fetchVaccinations(_workerId.value)
                fetchDashboardSummary(_workerId.value)
                onSuccess()
            }.onFailure { err ->
                val msg = err.message ?: ""
                if (msg.contains("403") || msg.contains("authorized", ignoreCase = true)) {
                    onError(msg)
                } else {
                    syncManager.saveOfflineVaccinationDelete(vaccinationId, patientName)
                    _vaccinations.value = _vaccinations.value.filter { v ->
                        v.getDisplayId() != vaccinationId && v.vaccinationId != vaccinationId && v.vaccination_id != vaccinationId && v.id != vaccinationId
                    }
                    onSuccess()
                }
            }
        }
    }

    fun updateHomeVisit(
        visitId: String,
        updatedData: Map<String, Any?>,
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            val result = repository.updateHomeVisit(visitId, updatedData)
            result.onSuccess {
                fetchHomeVisits(_workerId.value)
                fetchDashboardSummary(_workerId.value)
                onSuccess()
            }.onFailure { err ->
                onError(err.message ?: "Failed to update home visit record")
            }
        }
    }

    fun deleteHomeVisit(
        visitId: String,
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            val result = repository.deleteHomeVisit(visitId)
            result.onSuccess {
                _homeVisits.value = _homeVisits.value.filter { h -> h.visitId != visitId && h.id != visitId }
                fetchHomeVisits(_workerId.value)
                fetchDashboardSummary(_workerId.value)
                onSuccess()
            }.onFailure { err ->
                onError(err.message ?: "Failed to delete home visit record")
            }
        }
    }

    fun deleteRiskPrediction(
        recordId: String,
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            val result = repository.deleteRiskPrediction(recordId)
            result.onSuccess {
                _riskHistory.value = _riskHistory.value.filter { r -> r.recordId != recordId && r.patientId != recordId && r.id != recordId && r.getDisplayId() != recordId }
                fetchRiskPredictions(_workerId.value)
                fetchDashboardSummary(_workerId.value)
                onSuccess()
            }.onFailure { err ->
                val errMsg = err.message ?: "Failed to delete risk prediction record"
                onError(errMsg)
            }
        }
    }

    fun updateProfile(
        profileData: Map<String, Any?>,
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            val result = repository.updateProfile(profileData)
            result.onSuccess {
                if (profileData.containsKey("name") || profileData.containsKey("fullName")) {
                    val newName = (profileData["name"] ?: profileData["fullName"] ?: _workerName.value).toString()
                    _workerName.value = newName
                }
                fetchDashboardSummary(_workerId.value)
                onSuccess()
            }.onFailure { err ->
                onError(err.message ?: "Failed to update profile")
            }
        }
    }

    fun changePassword(
        oldPass: String,
        newPass: String,
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            val result = repository.changePassword(oldPass, newPass)
            result.onSuccess {
                onSuccess()
            }.onFailure { err ->
                onError(err.message ?: "Failed to change password")
            }
        }
    }

    fun updateProfilePhoto(
        bitmap: android.graphics.Bitmap,
        onSuccess: () -> Unit = {},
        onError: (String) -> Unit = {}
    ) {
        viewModelScope.launch {
            try {
                val context = getApplication<Application>().applicationContext
                val processedBitmap = com.example.ashaehrcompanion.util.ImageUtils.cropAndScaleBitmap(bitmap, 1024)
                val savedFile = com.example.ashaehrcompanion.util.ImageUtils.saveBitmapToInternalStorage(context, processedBitmap, _workerId.value)
                val localPath = savedFile.absolutePath

                tokenManager.saveProfilePhotoPath(localPath)
                _profilePhotoPath.value = localPath

                val base64Str = com.example.ashaehrcompanion.util.ImageUtils.bitmapToBase64(processedBitmap)

                if (isOnline.value) {
                    val result = repository.uploadProfilePhoto(_workerId.value, base64Str)
                    result.onSuccess { remoteUrl ->
                        tokenManager.saveProfilePhotoUrl(remoteUrl)
                        _profilePhotoUrl.value = remoteUrl
                        onSuccess()
                    }.onFailure {
                        syncManager.saveOfflineProfilePhoto(_workerId.value, localPath, base64Str)
                        onSuccess()
                    }
                } else {
                    syncManager.saveOfflineProfilePhoto(_workerId.value, localPath, base64Str)
                    onSuccess()
                }
            } catch (e: Exception) {
                onError(e.message ?: "Failed to save profile photo")
            }
        }
    }

    fun removeProfilePhoto(
        onSuccess: () -> Unit = {},
        onError: (String) -> Unit = {}
    ) {
        viewModelScope.launch {
            try {
                val currentPath = tokenManager.getProfilePhotoPath()
                if (!currentPath.isNullOrBlank()) {
                    val file = java.io.File(currentPath)
                    if (file.exists()) {
                        file.delete()
                    }
                }

                tokenManager.clearProfilePhoto()
                _profilePhotoPath.value = null
                _profilePhotoUrl.value = null

                if (isOnline.value) {
                    val result = repository.deleteProfilePhoto(_workerId.value)
                    result.onSuccess {
                        onSuccess()
                    }.onFailure {
                        syncManager.saveOfflineProfilePhotoDelete(_workerId.value)
                        onSuccess()
                    }
                } else {
                    syncManager.saveOfflineProfilePhotoDelete(_workerId.value)
                    onSuccess()
                }
            } catch (e: Exception) {
                onError(e.message ?: "Failed to remove profile photo")
            }
        }
    }

    fun fetchProfilePhotoFromBackend() {
        if (!isOnline.value) return
        viewModelScope.launch {
            val hasPendingPhoto = syncManager.pendingList.value.any { it.entity_type == "PROFILE_PHOTO" || it.recordType == "PROFILE_PHOTO" }
            if (hasPendingPhoto) {
                return@launch
            }
            val result = repository.getWorkerProfile(_workerId.value)
            result.onSuccess { data ->
                val remoteUrl = (data["profilePhotoUrl"] ?: data["profileImage"])?.toString()
                if (!remoteUrl.isNullOrBlank()) {
                    val currentLocalPath = tokenManager.getProfilePhotoPath()
                    if (!currentLocalPath.isNullOrBlank()) {
                        val file = java.io.File(currentLocalPath)
                        if (file.exists()) file.delete()
                    }
                    tokenManager.saveProfilePhotoPath(null)
                    _profilePhotoPath.value = null
                    tokenManager.saveProfilePhotoUrl(remoteUrl)
                    _profilePhotoUrl.value = remoteUrl
                }
            }
        }
    }

    // --- ADMIN SYSTEM METHODS ---
    fun performAdminLogin(identity: String, password: String, onResult: (Boolean, String?) -> Unit) {
        viewModelScope.launch {
            val result = repository.adminLogin(identity, password)
            result.onSuccess { res ->
                if (!res.token.isNullOrBlank()) {
                    val wId = res.workerId ?: "ADM-1001"
                    val wName = res.name ?: "System Administrator"
                    val email = res.email ?: "saveethas170@gmail.com"
                    tokenManager.saveSession(token = res.token, workerId = wId, name = wName, email = email, role = "admin")
                    _workerId.value = wId
                    _workerName.value = wName
                    onResult(true, null)
                } else {
                    onResult(false, res.message ?: "Admin authentication failed.")
                }
            }.onFailure { err ->
                onResult(false, err.message ?: "Admin login error.")
            }
        }
    }

    fun performAdminGoogleLogin(googleToken: String, onResult: (Boolean, String?) -> Unit) {
        viewModelScope.launch {
            val result = repository.adminGoogleLogin(googleToken)
            result.onSuccess { res ->
                if (!res.token.isNullOrBlank()) {
                    val wId = res.workerId ?: "ADM-1001"
                    val wName = res.name ?: "System Administrator"
                    val email = res.email ?: "saveethas170@gmail.com"
                    tokenManager.saveSession(token = res.token, workerId = wId, name = wName, email = email, role = "admin")
                    _workerId.value = wId
                    _workerName.value = wName
                    onResult(true, null)
                } else {
                    onResult(false, res.message ?: "Admin Google authentication failed.")
                }
            }.onFailure { err ->
                onResult(false, err.message ?: "Admin Google authentication error.")
            }
        }
    }

    fun performAdminRequestOtp(email: String, onResult: (Boolean, String?, String?) -> Unit) {
        viewModelScope.launch {
            val result = repository.adminRequestOtp(email)
            result.onSuccess { data ->
                val msg = data["message"]?.toString()
                val otpCode = data["otp"]?.toString()
                onResult(true, msg, otpCode)
            }.onFailure { err ->
                onResult(false, err.message, null)
            }
        }
    }

    fun performAdminVerifyOtp(email: String, otp: String, onResult: (Boolean, String?) -> Unit) {
        viewModelScope.launch {
            val result = repository.adminVerifyOtp(email, otp)
            result.onSuccess { res ->
                if (!res.token.isNullOrBlank()) {
                    val wId = res.workerId ?: "ADM-1001"
                    val wName = res.name ?: "System Administrator"
                    val emailVal = res.email ?: email
                    tokenManager.saveSession(token = res.token, workerId = wId, name = wName, email = emailVal, role = "admin")
                    _workerId.value = wId
                    _workerName.value = wName
                    onResult(true, null)
                } else {
                    onResult(false, res.message ?: "OTP verification failed.")
                }
            }.onFailure { err ->
                onResult(false, err.message ?: "OTP verification error.")
            }
        }
    }

    fun fetchAdminSummaryData(onResult: (Boolean, Map<String, Any>?, String?) -> Unit) {
        viewModelScope.launch {
            val result = repository.getAdminDashboardSummary()
            result.onSuccess { data ->
                onResult(true, data, null)
            }.onFailure { err ->
                onResult(false, null, err.message)
            }
        }
    }

    fun triggerAdminSyncNow(onResult: (Boolean, String?) -> Unit) {
        viewModelScope.launch {
            val result = repository.triggerAdminSync()
            result.onSuccess { data ->
                onResult(true, data["message"]?.toString())
            }.onFailure { err ->
                onResult(false, err.message)
            }
        }
    }

    fun fetchAdminWorkers(onResult: (Boolean, List<Map<String, Any>>, String?) -> Unit) {
        viewModelScope.launch {
            val result = repository.getAdminWorkers()
            result.onSuccess { list ->
                onResult(true, list, null)
            }.onFailure { err ->
                onResult(false, emptyList(), err.message)
            }
        }
    }

    fun fetchAdminPatients(search: String? = null, village: String? = null, onResult: (Boolean, List<Map<String, Any>>, String?) -> Unit) {
        viewModelScope.launch {
            val result = repository.getAdminPatients(search, village)
            result.onSuccess { data ->
                @Suppress("UNCHECKED_CAST")
                val list = (data["patients"] as? List<Map<String, Any>>) ?: emptyList()
                onResult(true, list, null)
            }.onFailure { err ->
                onResult(false, emptyList(), err.message)
            }
        }
    }

    fun fetchAdminProfile(onResult: (Boolean, Map<String, Any>?, String?) -> Unit) {
        viewModelScope.launch {
            val result = repository.getAdminProfile()
            result.onSuccess { data ->
                onResult(true, data, null)
            }.onFailure { err ->
                onResult(false, null, err.message)
            }
        }
    }

    fun updateAdminProfile(body: Map<String, Any>, onResult: (Boolean, String?) -> Unit) {
        viewModelScope.launch {
            val result = repository.updateAdminProfile(body)
            result.onSuccess { data ->
                onResult(true, data["message"]?.toString() ?: "Profile updated successfully")
            }.onFailure { err ->
                onResult(false, err.message)
            }
        }
    }

    fun uploadAdminProfilePhoto(part: okhttp3.MultipartBody.Part, onResult: (Boolean, String?, String?) -> Unit) {
        viewModelScope.launch {
            val result = repository.uploadAdminProfilePhoto(part)
            result.onSuccess { data ->
                val photoUrl = data["profilePhoto"]?.toString()
                onResult(true, photoUrl, null)
            }.onFailure { err ->
                onResult(false, null, err.message)
            }
        }
    }

    fun deleteAdminProfilePhoto(onResult: (Boolean, String?) -> Unit) {
        viewModelScope.launch {
            val result = repository.deleteAdminProfilePhoto()
            result.onSuccess { data ->
                onResult(true, data["message"]?.toString() ?: "Photo removed")
            }.onFailure { err ->
                onResult(false, err.message)
            }
        }
    }

    fun changeAdminPassword(currentPass: String, newPass: String, onResult: (Boolean, String?) -> Unit) {
        viewModelScope.launch {
            val result = repository.changeAdminPassword(currentPass, newPass)
            result.onSuccess { data ->
                onResult(true, data["message"]?.toString() ?: "Password changed successfully")
            }.onFailure { err ->
                onResult(false, err.message)
            }
        }
    }

    fun fetchAdminPreferences(onResult: (Boolean, Map<String, Boolean>?, String?) -> Unit) {
        viewModelScope.launch {
            val result = repository.getAdminPreferences()
            result.onSuccess { data ->
                @Suppress("UNCHECKED_CAST")
                val prefs = data["preferences"] as? Map<String, Boolean>
                onResult(true, prefs, null)
            }.onFailure { err ->
                onResult(false, null, err.message)
            }
        }
    }

    fun updateAdminPreferences(prefs: Map<String, Boolean>, onResult: (Boolean, String?) -> Unit) {
        viewModelScope.launch {
            val result = repository.updateAdminPreferences(prefs)
            result.onSuccess { data ->
                onResult(true, data["message"]?.toString() ?: "Preferences saved")
            }.onFailure { err ->
                onResult(false, err.message)
            }
        }
    }

    fun fetchAdminSessions(onResult: (Boolean, List<Map<String, Any>>, String?) -> Unit) {
        viewModelScope.launch {
            val result = repository.getAdminSessions()
            result.onSuccess { data ->
                @Suppress("UNCHECKED_CAST")
                val list = (data["sessions"] as? List<Map<String, Any>>) ?: emptyList()
                onResult(true, list, null)
            }.onFailure { err ->
                onResult(false, emptyList(), err.message)
            }
        }
    }

    fun terminateAdminSession(sessionId: String, onResult: (Boolean, String?) -> Unit) {
        viewModelScope.launch {
            val result = repository.terminateAdminSession(sessionId)
            result.onSuccess { data ->
                onResult(true, data["message"]?.toString() ?: "Session terminated")
            }.onFailure { err ->
                onResult(false, err.message)
            }
        }
    }

    fun fetchSystemInfo(onResult: (Boolean, Map<String, Any>?, String?) -> Unit) {
        viewModelScope.launch {
            val result = repository.getSystemInfo()
            result.onSuccess { data ->
                onResult(true, data, null)
            }.onFailure { err ->
                onResult(false, null, err.message)
            }
        }
    }

    fun fetchPatientsByVillage(onResult: (Boolean, List<Map<String, Any>>, String?) -> Unit) {
        viewModelScope.launch {
            val result = repository.getPatientsByVillage()
            result.onSuccess { data ->
                @Suppress("UNCHECKED_CAST")
                val list = (data["villages"] as? List<Map<String, Any>>) ?: emptyList()
                onResult(true, list, null)
            }.onFailure { err ->
                onResult(false, emptyList(), err.message)
            }
        }
    }

    fun fetchMaternalRiskDistribution(onResult: (Boolean, Map<String, Any>?, String?) -> Unit) {
        viewModelScope.launch {
            val result = repository.getMaternalRiskDistribution()
            result.onSuccess { data -> onResult(true, data, null) }
                .onFailure { err -> onResult(false, null, err.message) }
        }
    }

    fun fetchChildHealthStatus(onResult: (Boolean, Map<String, Any>?, String?) -> Unit) {
        viewModelScope.launch {
            val result = repository.getChildHealthStatus()
            result.onSuccess { data -> onResult(true, data, null) }
                .onFailure { err -> onResult(false, null, err.message) }
        }
    }

    fun fetchAiRiskSummary(onResult: (Boolean, Map<String, Any>?, String?) -> Unit) {
        viewModelScope.launch {
            val result = repository.getAiRiskSummary()
            result.onSuccess { data -> onResult(true, data, null) }
                .onFailure { err -> onResult(false, null, err.message) }
        }
    }

    fun fetchMonthlyRegistrations(onResult: (Boolean, Map<String, Any>?, String?) -> Unit) {
        viewModelScope.launch {
            val result = repository.getMonthlyRegistrations()
            result.onSuccess { data -> onResult(true, data, null) }
                .onFailure { err -> onResult(false, null, err.message) }
        }
    }

    fun fetchVaccinationCoverage(onResult: (Boolean, Map<String, Any>?, String?) -> Unit) {
        viewModelScope.launch {
            val result = repository.getVaccinationCoverage()
            result.onSuccess { data -> onResult(true, data, null) }
                .onFailure { err -> onResult(false, null, err.message) }
        }
    }

    fun fetchAdminRecentActivity(onResult: (Boolean, List<Map<String, Any>>, String?) -> Unit) {
        viewModelScope.launch {
            val result = repository.getAdminRecentActivity()
            result.onSuccess { data ->
                @Suppress("UNCHECKED_CAST")
                val list = (data["activities"] as? List<Map<String, Any>>) ?: emptyList()
                onResult(true, list, null)
            }.onFailure { err ->
                onResult(false, emptyList(), err.message)
            }
        }
    }

    fun downloadPdfReport(context: android.content.Context, workerId: String? = null, village: String? = null, onResult: (Boolean, java.io.File?, String?) -> Unit) {
        viewModelScope.launch {
            val res = repository.downloadPdfReport(workerId, village)
            if (res.isSuccess && res.getOrNull() != null) {
                val todayStr = java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.getDefault()).format(java.util.Date())
                val fileName = "ASHA_EHR_Health_Summary_$todayStr.pdf"
                val file = com.example.ashaehrcompanion.util.ReportFileHelper.saveResponseBodyToCache(context, res.getOrNull()!!, fileName)
                if (file != null) {
                    onResult(true, file, null)
                } else {
                    onResult(false, null, "Failed to write PDF report to storage")
                }
            } else {
                val err = res.exceptionOrNull()?.message ?: "Unable to generate PDF report. Internet connection required."
                onResult(false, null, err)
            }
        }
    }

    fun downloadExcelReport(context: android.content.Context, workerId: String? = null, village: String? = null, onResult: (Boolean, java.io.File?, String?) -> Unit) {
        viewModelScope.launch {
            val res = repository.downloadExcelReport(workerId, village)
            if (res.isSuccess && res.getOrNull() != null) {
                val todayStr = java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.getDefault()).format(java.util.Date())
                val fileName = "ASHA_EHR_Data_Register_$todayStr.xlsx"
                val file = com.example.ashaehrcompanion.util.ReportFileHelper.saveResponseBodyToCache(context, res.getOrNull()!!, fileName)
                if (file != null) {
                    onResult(true, file, null)
                } else {
                    onResult(false, null, "Failed to write Excel report to storage")
                }
            } else {
                val err = res.exceptionOrNull()?.message ?: "Unable to generate Excel report. Internet connection required."
                onResult(false, null, err)
            }
        }
    }

    fun downloadCsvReport(context: android.content.Context, workerId: String? = null, village: String? = null, onResult: (Boolean, java.io.File?, String?) -> Unit) {
        viewModelScope.launch {
            val res = repository.downloadCsvReport(workerId, village)
            if (res.isSuccess && res.getOrNull() != null) {
                val todayStr = java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.getDefault()).format(java.util.Date())
                val fileName = "ASHA_EHR_Field_Data_$todayStr.csv"
                val file = com.example.ashaehrcompanion.util.ReportFileHelper.saveResponseBodyToCache(context, res.getOrNull()!!, fileName)
                if (file != null) {
                    onResult(true, file, null)
                } else {
                    onResult(false, null, "Failed to write CSV report to storage")
                }
            } else {
                val err = res.exceptionOrNull()?.message ?: "Unable to generate CSV report. Internet connection required."
                onResult(false, null, err)
            }
        }
    }
}
