package com.example.ashaehrcompanion.ui.screens

import androidx.compose.animation.*
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import android.net.Uri
import android.graphics.BitmapFactory
import android.graphics.ImageDecoder
import android.os.Build
import android.provider.MediaStore
import android.util.Base64
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Image
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.platform.LocalContext
import com.example.ashaehrcompanion.data.model.Patient
import com.example.ashaehrcompanion.data.model.ConsultationRecord
import com.example.ashaehrcompanion.ui.theme.*
import com.example.ashaehrcompanion.viewmodel.AshaViewModel
import kotlinx.coroutines.launch
import kotlin.random.Random

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PatientsScreen(
    viewModel: AshaViewModel,
    onBack: () -> Unit,
    onNavigate: (String) -> Unit
) {
    val rawPatients by viewModel.patients.collectAsState()
    val isLoading by viewModel.isLoadingPatients.collectAsState()
    val workerId by viewModel.workerId.collectAsState()
    val isOnline by viewModel.isOnline.collectAsState()

    var searchQuery by remember { mutableStateOf("") }
    var selectedGenderFilter by remember { mutableStateOf("All") }
    var selectedAgeFilter by remember { mutableStateOf("All") }

    var selectedPatientForDetails by remember { mutableStateOf<Patient?>(null) }
    var patientToEdit by remember { mutableStateOf<Patient?>(null) }
    var patientToDelete by remember { mutableStateOf<Patient?>(null) }

    var showAddPatientDialog by remember { mutableStateOf(false) }
    var showAddConsultationDialog by remember { mutableStateOf(false) }
    var consultationToView by remember { mutableStateOf<ConsultationRecord?>(null) }
    var consultationToEdit by remember { mutableStateOf<ConsultationRecord?>(null) }
    var consultationToDelete by remember { mutableStateOf<ConsultationRecord?>(null) }

    var viewMode by remember { mutableStateOf("Table") } // "Table" or "Card"

    var currentPage by remember { mutableStateOf(1) }
    val itemsPerPage = 8

    val snackbarHostState = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()

    LaunchedEffect(Unit) {
        viewModel.fetchPatients(workerId)
    }

    // Filter logic matching Web PatientListScreen
    val filteredPatients = remember(rawPatients, searchQuery, selectedGenderFilter, selectedAgeFilter) {
        rawPatients.filter { p ->
            val q = searchQuery.lowercase().trim()
            val pName = p.getDisplayName().lowercase()
            val pId = p.getDisplayId().lowercase()
            val pVillage = (p.village ?: "").lowercase()
            val pPhone = p.getDisplayPhone().lowercase()

            val matchesQuery = q.isBlank() || pId.contains(q) || pName.contains(q) || pVillage.contains(q) || pPhone.contains(q)

            val matchesGender = when (selectedGenderFilter) {
                "Female" -> (p.gender ?: "").equals("Female", ignoreCase = true) || (p.gender ?: "").equals("F", ignoreCase = true)
                "Male" -> (p.gender ?: "").equals("Male", ignoreCase = true) || (p.gender ?: "").equals("M", ignoreCase = true)
                else -> true
            }

            val matchesAge = when (selectedAgeFilter) {
                "Child" -> p.age in 0..12
                "Senior" -> p.age >= 60
                else -> true
            }

            matchesQuery && matchesGender && matchesAge
        }
    }

    LaunchedEffect(searchQuery, selectedGenderFilter, selectedAgeFilter) {
        currentPage = 1
    }

    val totalPages = (filteredPatients.size + itemsPerPage - 1) / itemsPerPage.coerceAtLeast(1)
    val actualTotalPages = if (totalPages < 1) 1 else totalPages
    val paginatedPatients = remember(filteredPatients, currentPage) {
        val startIndex = (currentPage - 1) * itemsPerPage
        if (startIndex < filteredPatients.size) {
            filteredPatients.drop(startIndex).take(itemsPerPage)
        } else {
            emptyList()
        }
    }

    Scaffold(
        snackbarHost = { SnackbarHost(hostState = snackbarHostState) },
        containerColor = HealthcareBg
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .verticalScroll(rememberScrollState())
                .padding(16.dp)
        ) {
            // Online Status Banner Card (Matching Web Top Banner)
            Card(
                modifier = Modifier
                    .wrapContentWidth()
                    .padding(bottom = 12.dp),
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                border = BorderStroke(1.dp, Color(0xFFE0E0E0))
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(10.dp)
                            .clip(CircleShape)
                            .background(if (isOnline) Color(0xFF2E7D32) else Color(0xFFE53935))
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Column {
                        Text(
                            text = if (isOnline) "● Online" else "● Offline",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold,
                            color = if (isOnline) Color(0xFF2E7D32) else Color(0xFFE53935)
                        )
                        Text(
                            text = if (isOnline) "All records synchronized" else "Changes saved locally",
                            fontSize = 10.sp,
                            color = TextSecondary
                        )
                    }
                }
            }

            // Navigation & Header Section matching Web Screen
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 14.dp),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        OutlinedButton(
                            onClick = onBack,
                            shape = RoundedCornerShape(8.dp),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = RoyalBlue)
                        ) {
                            Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Dashboard", modifier = Modifier.size(14.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Dashboard", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }

                        Button(
                            onClick = { showAddPatientDialog = true },
                            shape = RoundedCornerShape(10.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = RoyalBlue),
                            contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp)
                        ) {
                            Icon(Icons.Default.PersonAdd, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Register New Patient", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    Text(
                        text = "Patient Health Records Directory",
                        fontSize = 22.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = Color(0xFF0D47A1)
                    )
                    Spacer(modifier = Modifier.height(2.dp))
                    Text(
                        text = "Comprehensive ASHA EHR Master Patient Index",
                        fontSize = 13.sp,
                        color = TextSecondary
                    )
                }
            }

            // Search Bar & Refresh Row matching Web App
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 12.dp),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    OutlinedTextField(
                        value = searchQuery,
                        onValueChange = { searchQuery = it },
                        modifier = Modifier.fillMaxWidth(),
                        placeholder = { Text("Search by Patient Name, ID, Village, or Phone...", fontSize = 13.sp) },
                        leadingIcon = { Icon(Icons.Default.Search, contentDescription = "Search", tint = RoyalBlue) },
                        trailingIcon = {
                            if (searchQuery.isNotEmpty()) {
                                IconButton(onClick = { searchQuery = "" }) {
                                    Icon(Icons.Default.Clear, contentDescription = "Clear Search", tint = Color.Gray)
                                }
                            }
                        },
                        shape = RoundedCornerShape(10.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedContainerColor = Color(0xFFF4F8FC),
                            unfocusedContainerColor = Color(0xFFF4F8FC),
                            focusedBorderColor = RoyalBlue
                        ),
                        singleLine = true
                    )

                    Spacer(modifier = Modifier.height(10.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        OutlinedButton(
                            onClick = {
                                viewModel.fetchPatients(workerId)
                                scope.launch {
                                    snackbarHostState.showSnackbar("Refreshing patient directory...")
                                }
                            },
                            shape = RoundedCornerShape(8.dp),
                            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = RoyalBlue)
                        ) {
                            Icon(Icons.Default.Refresh, contentDescription = "Refresh", modifier = Modifier.size(15.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Refresh", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }

                        // View mode switcher: Table / Card
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            FilterChip(
                                selected = viewMode == "Table",
                                onClick = { viewMode = "Table" },
                                label = { Text("Table View") },
                                leadingIcon = { Icon(Icons.Default.TableChart, contentDescription = null, modifier = Modifier.size(14.dp)) }
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            FilterChip(
                                selected = viewMode == "Card",
                                onClick = { viewMode = "Card" },
                                label = { Text("Card View") },
                                leadingIcon = { Icon(Icons.Default.ViewAgenda, contentDescription = null, modifier = Modifier.size(14.dp)) }
                            )
                        }
                    }
                }
            }

            // Gender & Age Filter Chips Row
            LazyRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.padding(bottom = 12.dp)
            ) {
                item {
                    FilterChip(
                        selected = selectedGenderFilter == "All" && selectedAgeFilter == "All",
                        onClick = { selectedGenderFilter = "All"; selectedAgeFilter = "All" },
                        label = { Text("All Patients") }
                    )
                }
                item {
                    FilterChip(
                        selected = selectedGenderFilter == "Female",
                        onClick = { selectedGenderFilter = if (selectedGenderFilter == "Female") "All" else "Female" },
                        label = { Text("Female ♀") }
                    )
                }
                item {
                    FilterChip(
                        selected = selectedGenderFilter == "Male",
                        onClick = { selectedGenderFilter = if (selectedGenderFilter == "Male") "All" else "Male" },
                        label = { Text("Male ♂") }
                    )
                }
                item {
                    FilterChip(
                        selected = selectedAgeFilter == "Child",
                        onClick = { selectedAgeFilter = if (selectedAgeFilter == "Child") "All" else "Child" },
                        label = { Text("Child (0-12y)") }
                    )
                }
                item {
                    FilterChip(
                        selected = selectedAgeFilter == "Senior",
                        onClick = { selectedAgeFilter = if (selectedAgeFilter == "Senior") "All" else "Senior" },
                        label = { Text("Senior (60y+)") }
                    )
                }
            }

            // Main Table / Card Directory View Container
            Card(
                modifier = Modifier
                    .fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                elevation = CardDefaults.cardElevation(defaultElevation = 3.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    if (isLoading) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(220.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                CircularProgressIndicator(color = RoyalBlue)
                                Spacer(modifier = Modifier.height(12.dp))
                                Text("Loading Patients Directory...", fontSize = 13.sp, color = RoyalBlue, fontWeight = FontWeight.Bold)
                            }
                        }
                    } else if (filteredPatients.isEmpty()) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(200.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = "No patient records found.",
                                fontSize = 14.sp,
                                color = Color(0xFF78909C),
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                    } else if (viewMode == "Table") {
                        // Exact Web Table View Layout
                        val horizontalScrollState = rememberScrollState()

                        Column(modifier = Modifier.fillMaxWidth()) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .horizontalScroll(horizontalScrollState)
                            ) {
                                Column {
                                    // Table Header Row
                                    Row(
                                        modifier = Modifier
                                            .background(Color(0xFFF4F8FC))
                                            .padding(vertical = 12.dp, horizontal = 8.dp),
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text("PATIENT ID", modifier = Modifier.width(110.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("FULL NAME", modifier = Modifier.width(160.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("AGE", modifier = Modifier.width(70.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("GENDER", modifier = Modifier.width(90.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("VILLAGE", modifier = Modifier.width(110.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("PHONE NUMBER", modifier = Modifier.width(130.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("STATUS", modifier = Modifier.width(90.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("ACTIONS", modifier = Modifier.width(220.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                    }

                                    HorizontalDivider(color = Color(0xFFE0E0E0))

                                    // Table Data Rows
                                    paginatedPatients.forEach { patient ->
                                        Row(
                                            modifier = Modifier
                                                .clickable { selectedPatientForDetails = patient }
                                                .padding(vertical = 10.dp, horizontal = 8.dp),
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            // Patient ID
                                            Text(
                                                text = patient.getDisplayId(),
                                                modifier = Modifier.width(110.dp),
                                                fontSize = 12.sp,
                                                fontWeight = FontWeight.Bold,
                                                color = RoyalBlue
                                            )

                                            // Full Name with Mini Avatar
                                            Row(
                                                modifier = Modifier.width(160.dp),
                                                verticalAlignment = Alignment.CenterVertically
                                            ) {
                                                PatientAvatar(
                                                    photoUrl = patient.photoUrl,
                                                    name = patient.getDisplayName(),
                                                    size = 26.dp,
                                                    fontSize = 11.sp
                                                )
                                                Spacer(modifier = Modifier.width(8.dp))
                                                Text(
                                                    text = patient.getDisplayName(),
                                                    fontSize = 12.sp,
                                                    fontWeight = FontWeight.Bold,
                                                    color = Color(0xFF0D47A1)
                                                )
                                            }

                                            // Age
                                            Text(
                                                text = "${patient.age} yrs",
                                                modifier = Modifier.width(70.dp),
                                                fontSize = 12.sp,
                                                color = Color(0xFF37474F)
                                            )

                                            // Gender
                                            Text(
                                                text = patient.gender ?: "Female",
                                                modifier = Modifier.width(90.dp),
                                                fontSize = 12.sp,
                                                color = Color(0xFF37474F)
                                            )

                                            // Village
                                            Text(
                                                text = patient.village ?: "Sakibanda",
                                                modifier = Modifier.width(110.dp),
                                                fontSize = 12.sp,
                                                color = Color(0xFF37474F)
                                            )

                                            // Phone Number
                                            Text(
                                                text = patient.getDisplayPhone(),
                                                modifier = Modifier.width(130.dp),
                                                fontSize = 12.sp,
                                                color = Color(0xFF37474F)
                                            )

                                            // Status Badge
                                            Box(modifier = Modifier.width(90.dp)) {
                                                Surface(
                                                    shape = RoundedCornerShape(10.dp),
                                                    color = Color(0xFFE8F5E9)
                                                ) {
                                                    Text(
                                                        text = "Active",
                                                        fontSize = 10.sp,
                                                        fontWeight = FontWeight.ExtraBold,
                                                        color = Color(0xFF2E7D32),
                                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                                                    )
                                                }
                                            }

                                            // Actions
                                            Row(
                                                modifier = Modifier.width(220.dp),
                                                horizontalArrangement = Arrangement.spacedBy(4.dp),
                                                verticalAlignment = Alignment.CenterVertically
                                            ) {
                                                Surface(
                                                    modifier = Modifier
                                                        .clip(RoundedCornerShape(6.dp))
                                                        .clickable { selectedPatientForDetails = patient },
                                                    color = Color(0xFFE3F2FD)
                                                ) {
                                                    Row(
                                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                                        verticalAlignment = Alignment.CenterVertically
                                                    ) {
                                                        Icon(Icons.Default.Visibility, contentDescription = "View", tint = RoyalBlue, modifier = Modifier.size(13.dp))
                                                        Spacer(modifier = Modifier.width(3.dp))
                                                        Text("View", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = RoyalBlue)
                                                    }
                                                }

                                                Surface(
                                                    modifier = Modifier
                                                        .clip(RoundedCornerShape(6.dp))
                                                        .border(1.dp, Color(0xFFCFD8DC), RoundedCornerShape(6.dp))
                                                        .clickable { patientToEdit = patient },
                                                    color = Color.White
                                                ) {
                                                    Row(
                                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                                        verticalAlignment = Alignment.CenterVertically
                                                    ) {
                                                        Icon(Icons.Default.Edit, contentDescription = "Edit", tint = RoyalBlue, modifier = Modifier.size(13.dp))
                                                        Spacer(modifier = Modifier.width(3.dp))
                                                        Text("Edit", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = RoyalBlue)
                                                    }
                                                }

                                                Surface(
                                                    modifier = Modifier
                                                        .clip(RoundedCornerShape(6.dp))
                                                        .border(1.dp, Color(0xFFFFCDD2), RoundedCornerShape(6.dp))
                                                        .clickable { patientToDelete = patient },
                                                    color = Color(0xFFFFEBEE)
                                                ) {
                                                    Row(
                                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                                        verticalAlignment = Alignment.CenterVertically
                                                    ) {
                                                        Icon(Icons.Default.Delete, contentDescription = "Delete", tint = Color(0xFFD32F2F), modifier = Modifier.size(13.dp))
                                                        Spacer(modifier = Modifier.width(3.dp))
                                                        Text("Delete", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFFD32F2F))
                                                    }
                                                }
                                            }
                                        }
                                        HorizontalDivider(color = Color(0xFFECEFF1))
                                    }
                                }
                            }
                        }
                    } else {
                        // Card View Layout
                        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            paginatedPatients.forEach { patient ->
                                WebStylePatientCard(
                                    patient = patient,
                                    onView = { selectedPatientForDetails = patient },
                                    onEdit = { patientToEdit = patient },
                                    onDelete = { patientToDelete = patient }
                                )
                            }
                        }
                    }

                    // Web Footer Pagination Row
                    Spacer(modifier = Modifier.height(16.dp))
                    HorizontalDivider(color = Color(0xFFECEFF1))
                    Spacer(modifier = Modifier.height(12.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Showing ${paginatedPatients.size} of ${filteredPatients.size} patients",
                            fontSize = 12.sp,
                            color = Color(0xFF78909C),
                            fontWeight = FontWeight.SemiBold
                        )

                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            OutlinedButton(
                                onClick = { if (currentPage > 1) currentPage-- },
                                enabled = currentPage > 1,
                                shape = RoundedCornerShape(6.dp),
                                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 2.dp),
                                modifier = Modifier.height(34.dp)
                            ) {
                                Icon(Icons.Default.ChevronLeft, contentDescription = "Prev", modifier = Modifier.size(14.dp))
                                Text("Prev", fontSize = 11.sp)
                            }

                            Text(
                                text = "$currentPage / $actualTotalPages",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = RoyalBlue
                            )

                            OutlinedButton(
                                onClick = { if (currentPage < actualTotalPages) currentPage++ },
                                enabled = currentPage < actualTotalPages,
                                shape = RoundedCornerShape(6.dp),
                                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 2.dp),
                                modifier = Modifier.height(34.dp)
                            ) {
                                Text("Next", fontSize = 11.sp)
                                Icon(Icons.Default.ChevronRight, contentDescription = "Next", modifier = Modifier.size(14.dp))
                            }
                        }
                    }
                }
            }
        }
    }

    // View Patient Profile EHR Modal & Consultation Timeline
    selectedPatientForDetails?.let { patient ->
        PatientProfileModal(
            patient = patient,
            viewModel = viewModel,
            onDismiss = { selectedPatientForDetails = null },
            onEdit = {
                selectedPatientForDetails = null
                patientToEdit = patient
            },
            onDelete = {
                selectedPatientForDetails = null
                patientToDelete = patient
            },
            onAddConsultation = {
                showAddConsultationDialog = true
            },
            onViewConsultation = { c ->
                consultationToView = c
            },
            onEditConsultation = { c ->
                consultationToEdit = c
            },
            onDeleteConsultation = { c ->
                consultationToDelete = c
            }
        )
    }

    // Add Consultation Dialog
    if (showAddConsultationDialog && selectedPatientForDetails != null) {
        ConsultationFormDialog(
            patient = selectedPatientForDetails!!,
            initialConsultation = null,
            viewModel = viewModel,
            onDismiss = { showAddConsultationDialog = false },
            onSuccess = {
                showAddConsultationDialog = false
                scope.launch {
                    snackbarHostState.showSnackbar("New consultation added to medical timeline!")
                }
            }
        )
    }

    // Edit Consultation Dialog
    consultationToEdit?.let { c ->
        selectedPatientForDetails?.let { patient ->
            ConsultationFormDialog(
                patient = patient,
                initialConsultation = c,
                viewModel = viewModel,
                onDismiss = { consultationToEdit = null },
                onSuccess = {
                    consultationToEdit = null
                    scope.launch {
                        snackbarHostState.showSnackbar("Consultation record updated successfully!")
                    }
                }
            )
        }
    }

    // View Consultation Detail Dialog
    consultationToView?.let { c ->
        ConsultationDetailDialog(
            consultation = c,
            onDismiss = { consultationToView = null }
        )
    }

    // Delete Consultation Dialog
    consultationToDelete?.let { c ->
        selectedPatientForDetails?.let { patient ->
            val pId = patient.patientId ?: patient.id ?: ""
            val cId = c.consultationId ?: c.id ?: ""
            AlertDialog(
                onDismissRequest = { consultationToDelete = null },
                title = {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Default.Warning, contentDescription = null, tint = AlertRed)
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("Delete Consultation", fontWeight = FontWeight.Bold, fontSize = 18.sp, color = AlertRed)
                    }
                },
                text = {
                    Text("Are you sure you want to delete this consultation record from the timeline?\n\nThis action cannot be undone.", fontSize = 14.sp, color = TextSecondary)
                },
                confirmButton = {
                    Button(
                        onClick = {
                            viewModel.deleteConsultation(cId, pId, onSuccess = {
                                consultationToDelete = null
                                scope.launch {
                                    snackbarHostState.showSnackbar("Consultation deleted from timeline.")
                                }
                            }, onError = { err ->
                                scope.launch {
                                    snackbarHostState.showSnackbar("Error: $err")
                                }
                            })
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFDC2626))
                    ) {
                        Text("Delete Record")
                    }
                },
                dismissButton = {
                    TextButton(onClick = { consultationToDelete = null }) {
                        Text("Cancel")
                    }
                }
            )
        }
    }

    // Edit Patient Dialog Modal
    patientToEdit?.let { patient ->
        EditPatientDialog(
            patient = patient,
            viewModel = viewModel,
            onDismiss = { patientToEdit = null },
            onSuccess = {
                patientToEdit = null
                scope.launch {
                    snackbarHostState.showSnackbar("Patient record updated successfully!")
                }
            }
        )
    }

    // Delete Confirmation Modal
    patientToDelete?.let { patient ->
        AlertDialog(
            onDismissRequest = { patientToDelete = null },
            title = {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Default.Warning, contentDescription = null, tint = AlertRed)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Delete Patient Record", fontWeight = FontWeight.Bold, fontSize = 18.sp, color = AlertRed)
                }
            },
            text = {
                Text(
                    "Are you sure you want to delete the patient record for ${patient.getDisplayName()} (${patient.getDisplayId()})?\n\nThis action cannot be undone.",
                    fontSize = 14.sp,
                    color = TextSecondary
                )
            },
            confirmButton = {
                Button(
                    onClick = {
                        val pId = patient.patientId ?: patient.id ?: ""
                        viewModel.deletePatient(
                            patientId = pId,
                            onSuccess = {
                                patientToDelete = null
                                scope.launch {
                                    snackbarHostState.showSnackbar("Patient record deleted successfully.")
                                }
                            },
                            onError = { err ->
                                scope.launch {
                                    snackbarHostState.showSnackbar("Error: $err")
                                }
                            }
                        )
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = AlertRed)
                ) {
                    Icon(Icons.Default.Delete, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("Delete", color = Color.White)
                }
            },
            dismissButton = {
                TextButton(onClick = { patientToDelete = null }) {
                    Text("Cancel")
                }
            }
        )
    }

    // Register Patient Dialog Modal (Matching Web /add-patient screen exactly)
    if (showAddPatientDialog) {
        FullWebAddPatientDialog(
            viewModel = viewModel,
            onDismiss = { showAddPatientDialog = false },
            onSuccess = {
                showAddPatientDialog = false
                scope.launch {
                    snackbarHostState.showSnackbar("Patient registered successfully!")
                }
            }
        )
    }
}

@Composable
fun PatientAvatar(
    photoUrl: String?,
    name: String,
    size: androidx.compose.ui.unit.Dp = 32.dp,
    fontSize: androidx.compose.ui.unit.TextUnit = 12.sp,
    modifier: Modifier = Modifier
) {
    var bitmapState by remember(photoUrl) { mutableStateOf<android.graphics.Bitmap?>(null) }

    LaunchedEffect(photoUrl) {
        if (!photoUrl.isNullOrBlank()) {
            kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
                try {
                    if (photoUrl.startsWith("data:image")) {
                        val base64Data = photoUrl.substringAfter("base64,")
                        val decodedBytes = Base64.decode(base64Data, Base64.NO_WRAP)
                        bitmapState = BitmapFactory.decodeByteArray(decodedBytes, 0, decodedBytes.size)
                    } else if (photoUrl.startsWith("http://") || photoUrl.startsWith("https://")) {
                        val adjustedUrl = photoUrl.replace("127.0.0.1", "192.168.137.1")
                            .replace("localhost", "192.168.137.1")
                            .replace("10.0.2.2", "192.168.137.1")
                        val url = java.net.URL(adjustedUrl)
                        val connection = url.openConnection()
                        connection.connectTimeout = 5000
                        connection.readTimeout = 5000
                        val inputStream = connection.getInputStream()
                        bitmapState = BitmapFactory.decodeStream(inputStream)
                    }
                } catch (e: Exception) {
                    bitmapState = null
                }
            }
        } else {
            bitmapState = null
        }
    }

    Surface(
        modifier = modifier.size(size),
        shape = CircleShape,
        color = RoyalBlue,
        border = BorderStroke(1.dp, Color.White)
    ) {
        Box(contentAlignment = Alignment.Center) {
            val bmp = bitmapState
            if (bmp != null) {
                Image(
                    bitmap = bmp.asImageBitmap(),
                    contentDescription = name,
                    modifier = Modifier.fillMaxSize().clip(CircleShape),
                    contentScale = androidx.compose.ui.layout.ContentScale.Crop
                )
            } else {
                Text(
                    text = name.take(1).uppercase(),
                    color = Color.White,
                    fontWeight = FontWeight.ExtraBold,
                    fontSize = fontSize
                )
            }
        }
    }
}

@Composable
fun WebStylePatientCard(
    patient: Patient,
    onView: () -> Unit,
    onEdit: () -> Unit,
    onDelete: () -> Unit
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onView() },
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = Color(0xFFFAFAFA)),
        border = BorderStroke(1.dp, Color(0xFFECEFF1))
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically
            ) {
                PatientAvatar(
                    photoUrl = patient.photoUrl,
                    name = patient.getDisplayName(),
                    size = 36.dp,
                    fontSize = 15.sp
                )

                Spacer(modifier = Modifier.width(10.dp))

                Column(modifier = Modifier.weight(1f)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = patient.getDisplayName(),
                            fontSize = 15.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = Color(0xFF0D47A1)
                        )
                        Spacer(modifier = Modifier.width(6.dp))

                        Surface(
                            shape = RoundedCornerShape(6.dp),
                            color = Color(0xFFF3E5F5)
                        ) {
                            Text(
                                text = patient.getDisplayId(),
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold,
                                color = DeepPurple,
                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(4.dp))

                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Text("Age: ${patient.age}y", fontSize = 11.sp, color = TextSecondary, fontWeight = FontWeight.SemiBold)

                        val genderColor = if ((patient.gender ?: "").contains("Fem", ignoreCase = true) || (patient.gender ?: "").equals("F", ignoreCase = true)) VibrantPink else RoyalBlue
                        Surface(
                            shape = RoundedCornerShape(6.dp),
                            color = genderColor.copy(alpha = 0.12f)
                        ) {
                            Text(
                                text = patient.gender ?: "General",
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold,
                                color = genderColor,
                                modifier = Modifier.padding(horizontal = 5.dp, vertical = 2.dp)
                            )
                        }

                        if (!patient.village.isNullOrBlank()) {
                            Surface(
                                shape = RoundedCornerShape(6.dp),
                                color = EmeraldGreen.copy(alpha = 0.12f)
                            ) {
                                Text(
                                    text = patient.village,
                                    fontSize = 10.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = EmeraldGreen,
                                    modifier = Modifier.padding(horizontal = 5.dp, vertical = 2.dp)
                                )
                            }
                        }

                        Text("• ${patient.getDisplayPhone()}", fontSize = 11.sp, color = TextSecondary)
                    }
                }

                Surface(
                    shape = RoundedCornerShape(10.dp),
                    color = Color(0xFFE8F5E9)
                ) {
                    Text(
                        text = "Active",
                        fontSize = 10.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = Color(0xFF2E7D32),
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.height(10.dp))
            HorizontalDivider(color = Color(0xFFF0F0F0))
            Spacer(modifier = Modifier.height(8.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.End,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Surface(
                    modifier = Modifier
                        .clip(RoundedCornerShape(6.dp))
                        .clickable { onView() },
                    color = Color(0xFFE3F2FD)
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(Icons.Default.Visibility, contentDescription = "View", tint = RoyalBlue, modifier = Modifier.size(14.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("View", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = RoyalBlue)
                    }
                }

                Spacer(modifier = Modifier.width(6.dp))

                Surface(
                    modifier = Modifier
                        .clip(RoundedCornerShape(6.dp))
                        .border(1.dp, Color(0xFFCFD8DC), RoundedCornerShape(6.dp))
                        .clickable { onEdit() },
                    color = Color.White
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(Icons.Default.Edit, contentDescription = "Edit", tint = RoyalBlue, modifier = Modifier.size(14.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Edit", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = RoyalBlue)
                    }
                }

                Spacer(modifier = Modifier.width(6.dp))

                Surface(
                    modifier = Modifier
                        .clip(RoundedCornerShape(6.dp))
                        .border(1.dp, Color(0xFFFFCDD2), RoundedCornerShape(6.dp))
                        .clickable { onDelete() },
                    color = Color(0xFFFFEBEE)
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(Icons.Default.Delete, contentDescription = "Delete", tint = Color(0xFFD32F2F), modifier = Modifier.size(14.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Delete", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFFD32F2F))
                    }
                }
            }
        }
    }
}

@Composable
fun PatientDetailsModal(
    patient: Patient,
    onDismiss: () -> Unit,
    onEdit: () -> Unit
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Row(verticalAlignment = Alignment.CenterVertically) {
                PatientAvatar(
                    photoUrl = patient.photoUrl,
                    name = patient.getDisplayName(),
                    size = 38.dp,
                    fontSize = 16.sp
                )
                Spacer(modifier = Modifier.width(10.dp))
                Column {
                    Text(patient.getDisplayName(), fontWeight = FontWeight.ExtraBold, fontSize = 18.sp, color = Color(0xFF0D47A1))
                    Text("Patient ID: ${patient.getDisplayId()}", fontSize = 12.sp, color = RoyalBlue, fontWeight = FontWeight.Bold)
                }
            }
        },
        text = {
            Column(
                modifier = Modifier
                    .verticalScroll(rememberScrollState())
                    .padding(vertical = 4.dp)
            ) {
                HorizontalDivider(color = Color(0xFFECEFF1))
                Spacer(modifier = Modifier.height(10.dp))

                DetailItemRow("Age & Gender", "${patient.age} years • ${patient.gender ?: "N/A"}")
                DetailItemRow("Village", patient.village ?: "N/A")
                DetailItemRow("Mobile Phone", patient.getDisplayPhone())
                DetailItemRow("Blood Group", patient.bloodGroup ?: "N/A")
                DetailItemRow("Status", "Active")
                DetailItemRow("Medical History", patient.medicalHistory.takeIf { !it.isNullOrBlank() } ?: "No chronic conditions reported.")
                if (!patient.allergies.isNullOrBlank()) {
                    DetailItemRow("Allergies", patient.allergies)
                }
            }
        },
        confirmButton = {
            Button(
                onClick = onEdit,
                colors = ButtonDefaults.buttonColors(containerColor = RoyalBlue)
            ) {
                Icon(Icons.Default.Edit, contentDescription = null, modifier = Modifier.size(16.dp))
                Spacer(modifier = Modifier.width(4.dp))
                Text("Edit Patient")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Close")
            }
        }
    )
}

@Composable
fun DetailItemRow(label: String, value: String) {
    Column(modifier = Modifier.padding(vertical = 4.dp)) {
        Text(text = label, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = TextSecondary)
        Text(text = value, fontSize = 13.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF263238))
    }
}

// Helper Web-Style Dropdown Component with ExposedDropdownMenuBox
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun WebStyleDropdown(
    label: String,
    options: List<String>,
    selectedOption: String,
    onOptionSelected: (String) -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true
) {
    var expanded by remember { mutableStateOf(false) }

    Column(modifier = modifier.fillMaxWidth()) {
        Text(
            text = label,
            fontSize = 12.sp,
            fontWeight = FontWeight.Bold,
            color = TextSecondary,
            modifier = Modifier.padding(bottom = 4.dp)
        )

        ExposedDropdownMenuBox(
            expanded = expanded,
            onExpandedChange = { if (enabled) expanded = !expanded }
        ) {
            OutlinedTextField(
                value = selectedOption,
                onValueChange = {},
                readOnly = true,
                enabled = enabled,
                trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = expanded) },
                colors = OutlinedTextFieldDefaults.colors(
                    focusedContainerColor = Color.White,
                    unfocusedContainerColor = Color.White,
                    disabledContainerColor = Color(0xFFECEFF1),
                    focusedBorderColor = RoyalBlue,
                    unfocusedBorderColor = Color(0xFFCFD8DC)
                ),
                shape = RoundedCornerShape(8.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .menuAnchor()
            )

            ExposedDropdownMenu(
                expanded = expanded,
                onDismissRequest = { expanded = false },
                modifier = Modifier.background(Color.White)
            ) {
                options.forEach { option ->
                    DropdownMenuItem(
                        text = {
                            Text(
                                text = option,
                                fontSize = 13.sp,
                                fontWeight = if (option == selectedOption) FontWeight.ExtraBold else FontWeight.Normal,
                                color = if (option == selectedOption) RoyalBlue else Color(0xFF263238)
                            )
                        },
                        onClick = {
                            onOptionSelected(option)
                            expanded = false
                        },
                        contentPadding = ExposedDropdownMenuDefaults.ItemContentPadding
                    )
                }
            }
        }
    }
}

// Full Web-Matching Add Patient Dialog Form (/add-patient)
@Composable
fun FullWebAddPatientDialog(
    viewModel: AshaViewModel,
    onDismiss: () -> Unit,
    onSuccess: () -> Unit
) {
    val autoGeneratedId = remember { "PAT-${Random.nextInt(1000, 9999)}" }
    val assignedVillages by viewModel.assignedVillages.collectAsState()
    val defaultVillages = remember { listOf("Sakibanda", "Kothapalli", "Ramapuram", "Gannavaram", "Ananthapur") }
    val villageOptions = remember(assignedVillages) {
        (assignedVillages + defaultVillages).distinct().filter { it.isNotBlank() }
    }

    var fullName by remember { mutableStateOf("") }
    var ageStr by remember { mutableStateOf("") }
    var gender by remember { mutableStateOf("Female") }
    var pregnancyStatus by remember { mutableStateOf("Not Pregnant") }
    var bloodGroup by remember { mutableStateOf("O+") }
    var phone by remember { mutableStateOf("") }
    var village by remember { mutableStateOf(villageOptions.firstOrNull() ?: "Sakibanda") }
    var status by remember { mutableStateOf("Active") }
    var address by remember { mutableStateOf("") }
    var medicalHistory by remember { mutableStateOf("") }
    var allergies by remember { mutableStateOf("") }
    var currentMedications by remember { mutableStateOf("") }
    var emergencyContact by remember { mutableStateOf("") }

    var heightStr by remember { mutableStateOf("") }
    var weightStr by remember { mutableStateOf("") }
    var systolicStr by remember { mutableStateOf("") }
    var diastolicStr by remember { mutableStateOf("") }
    var sugarStr by remember { mutableStateOf("") }
    var hbStr by remember { mutableStateOf("") }

    var errorMessage by remember { mutableStateOf<String?>(null) }
    var isSubmitting by remember { mutableStateOf(false) }

    val context = LocalContext.current
    var selectedPhotoUri by remember { mutableStateOf<Uri?>(null) }
    var photoBase64 by remember { mutableStateOf<String?>(null) }

    val photoPickerLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.GetContent()
    ) { uri: Uri? ->
        uri?.let {
            selectedPhotoUri = it
            try {
                val inputStream = context.contentResolver.openInputStream(it)
                val bytes = inputStream?.readBytes()
                if (bytes != null) {
                    val encoded = Base64.encodeToString(bytes, Base64.NO_WRAP)
                    photoBase64 = "data:image/jpeg;base64,$encoded"
                }
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }
    }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Column {
                OutlinedButton(
                    onClick = onDismiss,
                    shape = RoundedCornerShape(8.dp),
                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 2.dp)
                ) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = null, modifier = Modifier.size(12.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("Back to Patients", fontSize = 11.sp)
                }
                Spacer(modifier = Modifier.height(6.dp))
                Text("Register Patient", fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1), fontSize = 20.sp)
            }
        },
        text = {
            Column(
                modifier = Modifier
                    .verticalScroll(rememberScrollState())
                    .padding(vertical = 4.dp)
            ) {
                // Patient ID (Auto Generated)
                Text("Patient ID (Auto Generated)", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = TextSecondary)
                Spacer(modifier = Modifier.height(4.dp))
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(8.dp),
                    color = Color(0xFFECEFF1)
                ) {
                    Text(
                        text = autoGeneratedId,
                        modifier = Modifier.padding(12.dp),
                        fontWeight = FontWeight.Bold,
                        color = RoyalBlue,
                        fontSize = 14.sp
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                OutlinedTextField(
                    value = fullName,
                    onValueChange = { fullName = it },
                    label = { Text("Full Name *") },
                    placeholder = { Text("Enter patient full name") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true
                )

                Spacer(modifier = Modifier.height(10.dp))

                OutlinedTextField(
                    value = ageStr,
                    onValueChange = { ageStr = it },
                    label = { Text("Age *") },
                    placeholder = { Text("Enter age in years") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true
                )

                Spacer(modifier = Modifier.height(10.dp))

                // Gender Dropdown
                WebStyleDropdown(
                    label = "Gender *",
                    options = listOf("Female", "Male", "Other"),
                    selectedOption = gender,
                    onOptionSelected = { selected ->
                        gender = selected
                        if (selected != "Female") {
                            pregnancyStatus = "Not Pregnant"
                        }
                    }
                )

                if (gender.equals("Female", ignoreCase = true)) {
                    Spacer(modifier = Modifier.height(10.dp))
                    WebStyleDropdown(
                        label = "Pregnancy Status *",
                        options = listOf("Not Pregnant", "Pregnant"),
                        selectedOption = pregnancyStatus,
                        onOptionSelected = { selected -> pregnancyStatus = selected }
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                // Blood Group Dropdown
                WebStyleDropdown(
                    label = "Blood Group",
                    options = listOf("O+", "A+", "A-", "B+", "B-", "O-", "AB+", "AB-"),
                    selectedOption = bloodGroup,
                    onOptionSelected = { selected -> bloodGroup = selected }
                )

                Spacer(modifier = Modifier.height(10.dp))

                OutlinedTextField(
                    value = phone,
                    onValueChange = { phone = it },
                    label = { Text("Phone Number *") },
                    placeholder = { Text("10-digit phone number") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true
                )

                Spacer(modifier = Modifier.height(10.dp))

                // Village Dropdown
                WebStyleDropdown(
                    label = "Village *",
                    options = villageOptions,
                    selectedOption = if (village.isBlank()) villageOptions.firstOrNull() ?: "Sakibanda" else village,
                    onOptionSelected = { selected -> village = selected }
                )

                Spacer(modifier = Modifier.height(10.dp))

                // Status Dropdown
                WebStyleDropdown(
                    label = "Status",
                    options = listOf("Active", "Inactive"),
                    selectedOption = status,
                    onOptionSelected = { selected -> status = selected }
                )

                Spacer(modifier = Modifier.height(10.dp))

                OutlinedTextField(
                    value = address,
                    onValueChange = { address = it },
                    label = { Text("Address") },
                    placeholder = { Text("Enter residential address") },
                    modifier = Modifier.fillMaxWidth()
                )

                Spacer(modifier = Modifier.height(10.dp))

                OutlinedTextField(
                    value = medicalHistory,
                    onValueChange = { medicalHistory = it },
                    label = { Text("Medical History") },
                    placeholder = { Text("Any past illnesses or conditions...") },
                    modifier = Modifier.fillMaxWidth()
                )

                Spacer(modifier = Modifier.height(10.dp))

                OutlinedTextField(
                    value = allergies,
                    onValueChange = { allergies = it },
                    label = { Text("Allergies") },
                    placeholder = { Text("Known allergies...") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true
                )

                Spacer(modifier = Modifier.height(10.dp))

                OutlinedTextField(
                    value = currentMedications,
                    onValueChange = { currentMedications = it },
                    label = { Text("Current Medication") },
                    placeholder = { Text("Current medications...") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true
                )

                Spacer(modifier = Modifier.height(10.dp))

                OutlinedTextField(
                    value = emergencyContact,
                    onValueChange = { emergencyContact = it },
                    label = { Text("Emergency Contact") },
                    placeholder = { Text("Emergency Contact Name & Phone") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true
                )

                Spacer(modifier = Modifier.height(16.dp))

                Text(
                    text = "Optional Baseline Vitals & Clinical Measurements",
                    fontSize = 13.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = Color(0xFF0D47A1)
                )

                Spacer(modifier = Modifier.height(8.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = heightStr,
                        onValueChange = { heightStr = it },
                        label = { Text("Height (cm)") },
                        placeholder = { Text("e.g. 165") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = weightStr,
                        onValueChange = { weightStr = it },
                        label = { Text("Weight (kg)") },
                        placeholder = { Text("e.g. 60") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                }

                Spacer(modifier = Modifier.height(8.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = systolicStr,
                        onValueChange = { systolicStr = it },
                        label = { Text("Systolic BP") },
                        placeholder = { Text("e.g. 120") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = diastolicStr,
                        onValueChange = { diastolicStr = it },
                        label = { Text("Diastolic BP") },
                        placeholder = { Text("e.g. 80") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                }

                Spacer(modifier = Modifier.height(8.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = sugarStr,
                        onValueChange = { sugarStr = it },
                        label = { Text("Blood Sugar") },
                        placeholder = { Text("e.g. 95") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = hbStr,
                        onValueChange = { hbStr = it },
                        label = { Text("Hemoglobin") },
                        placeholder = { Text("e.g. 12.0") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                }

                Spacer(modifier = Modifier.height(14.dp))

                // Photo Upload Box
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    val photoBitmap = remember(selectedPhotoUri) {
                        if (selectedPhotoUri != null) {
                            try {
                                if (Build.VERSION.SDK_INT < 28) {
                                    @Suppress("DEPRECATION")
                                    MediaStore.Images.Media.getBitmap(context.contentResolver, selectedPhotoUri)
                                } else {
                                    val source = ImageDecoder.createSource(context.contentResolver, selectedPhotoUri!!)
                                    ImageDecoder.decodeBitmap(source)
                                }
                            } catch (e: Exception) {
                                null
                            }
                        } else {
                            null
                        }
                    }

                    Surface(
                        modifier = Modifier.size(54.dp),
                        shape = CircleShape,
                        color = Color(0xFFECEFF1),
                        border = BorderStroke(2.dp, RoyalBlue)
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            if (photoBitmap != null) {
                                Image(
                                    bitmap = photoBitmap.asImageBitmap(),
                                    contentDescription = "Selected Photo",
                                    modifier = Modifier.fillMaxSize().clip(CircleShape),
                                    contentScale = androidx.compose.ui.layout.ContentScale.Crop
                                )
                            } else {
                                Text("No Photo", fontSize = 10.sp, color = TextSecondary)
                            }
                        }
                    }

                    OutlinedButton(
                        onClick = { photoPickerLauncher.launch("image/*") },
                        shape = RoundedCornerShape(8.dp),
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = RoyalBlue)
                    ) {
                        Icon(Icons.Default.CloudUpload, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(if (selectedPhotoUri != null) "Change Photo" else "Upload Photo", fontSize = 12.sp)
                    }
                }

                errorMessage?.let { err ->
                    Spacer(modifier = Modifier.height(10.dp))
                    Text(err, color = AlertRed, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    val parsedAge = ageStr.toIntOrNull()
                    if (fullName.isBlank()) {
                        errorMessage = "Full Name is required."
                        return@Button
                    }
                    if (parsedAge == null) {
                        errorMessage = "Valid numeric Age is required."
                        return@Button
                    }
                    if (village.isBlank()) {
                        errorMessage = "Village is required."
                        return@Button
                    }

                    isSubmitting = true
                    viewModel.addNewPatient(
                        patient = Patient(
                            patientId = autoGeneratedId,
                            fullName = fullName,
                            patientName = fullName,
                            age = parsedAge,
                            gender = gender,
                            village = village,
                            phone = phone,
                            mobileNumber = phone,
                            bloodGroup = bloodGroup,
                            medicalHistory = medicalHistory,
                            allergies = allergies,
                            currentMedication = currentMedications,
                            emergencyContact = emergencyContact,
                            address = address,
                            photoUrl = photoBase64,
                            heightCm = heightStr.ifBlank { null },
                            weightKg = weightStr.ifBlank { null },
                            systolic = systolicStr.ifBlank { null },
                            diastolic = diastolicStr.ifBlank { null },
                            bloodSugar = sugarStr.ifBlank { null },
                            hemoglobin = hbStr.ifBlank { null }
                        ),
                        onSuccess = {
                            isSubmitting = false
                            onSuccess()
                        },
                        onError = { err ->
                            isSubmitting = false
                            errorMessage = err
                        }
                    )
                },
                colors = ButtonDefaults.buttonColors(containerColor = RoyalBlue),
                enabled = !isSubmitting
            ) {
                if (isSubmitting) {
                    CircularProgressIndicator(modifier = Modifier.size(18.dp), color = Color.White)
                } else {
                    Icon(Icons.Default.CheckCircle, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("Add Patient")
                }
            }
        },
        dismissButton = {
            OutlinedButton(onClick = onDismiss) {
                Text("Cancel")
            }
        }
    )
}

@Composable
fun PatientProfileModal(
    patient: Patient,
    viewModel: AshaViewModel,
    onDismiss: () -> Unit,
    onEdit: () -> Unit,
    onDelete: () -> Unit,
    onAddConsultation: () -> Unit,
    onViewConsultation: (ConsultationRecord) -> Unit,
    onEditConsultation: (ConsultationRecord) -> Unit,
    onDeleteConsultation: (ConsultationRecord) -> Unit
) {
    var selectedTab by remember { mutableStateOf(0) }
    val consultations by viewModel.patientConsultations.collectAsState()
    val isLoadingConsultations by viewModel.isLoadingConsultations.collectAsState()

    val pId = patient.patientId ?: patient.id ?: ""

    LaunchedEffect(pId) {
        if (pId.isNotBlank()) {
            viewModel.fetchPatientConsultations(pId)
        }
    }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Column {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        PatientAvatar(
                            photoUrl = patient.photoUrl,
                            name = patient.getDisplayName(),
                            size = 40.dp,
                            fontSize = 16.sp
                        )
                        Spacer(modifier = Modifier.width(10.dp))
                        Column {
                            Text(patient.getDisplayName(), fontWeight = FontWeight.ExtraBold, fontSize = 17.sp, color = Color(0xFF0D47A1))
                            Text("ID: ${patient.getDisplayId()} • ${patient.village ?: "Sakibanda"}", fontSize = 11.sp, color = RoyalBlue, fontWeight = FontWeight.Bold)
                        }
                    }

                    IconButton(onClick = onDismiss) {
                        Icon(Icons.Default.Close, contentDescription = "Close", tint = TextSecondary)
                    }
                }

                Spacer(modifier = Modifier.height(10.dp))

                TabRow(
                    selectedTabIndex = selectedTab,
                    containerColor = Color(0xFFF1F5F9),
                    contentColor = RoyalBlue
                ) {
                    Tab(
                        selected = selectedTab == 0,
                        onClick = { selectedTab = 0 },
                        text = { Text("Overview", fontWeight = FontWeight.Bold, fontSize = 12.sp) }
                    )
                    Tab(
                        selected = selectedTab == 1,
                        onClick = { selectedTab = 1 },
                        text = { Text("Timeline (${consultations.size})", fontWeight = FontWeight.Bold, fontSize = 12.sp) }
                    )
                }
            }
        },
        text = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState())
            ) {
                if (selectedTab == 0) {
                    // TAB 0: OVERVIEW & VITALS
                    Card(
                        modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                        colors = CardDefaults.cardColors(containerColor = Color(0xFFF8FAFC)),
                        border = BorderStroke(1.dp, Color(0xFFE2E8F0))
                    ) {
                        Column(modifier = Modifier.padding(10.dp)) {
                            Text("👤 Demographics & Contact", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = Color(0xFF1E293B))
                            Spacer(modifier = Modifier.height(4.dp))
                            DetailItemRow("Age & Gender", "${patient.age} years • ${patient.gender ?: "N/A"}")
                            DetailItemRow("Village", patient.village ?: "N/A")
                            DetailItemRow("Mobile Phone", patient.getDisplayPhone())
                            DetailItemRow("Blood Group", patient.bloodGroup ?: "O+")
                            DetailItemRow("Emergency Contact", patient.emergencyContact.takeIf { !it.isNullOrBlank() } ?: "N/A")
                        }
                    }

                    Card(
                        modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                        colors = CardDefaults.cardColors(containerColor = Color(0xFFF8FAFC)),
                        border = BorderStroke(1.dp, Color(0xFFE2E8F0))
                    ) {
                        Column(modifier = Modifier.padding(10.dp)) {
                            Text("🩺 Vitals & Measurements", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = Color(0xFF1E293B))
                            Spacer(modifier = Modifier.height(4.dp))
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                Column(modifier = Modifier.weight(1f)) {
                                    DetailItemRow("Height", if (!patient.heightCm.isNullOrBlank()) "${patient.heightCm} cm" else "N/A")
                                    DetailItemRow("Blood Pressure", if (!patient.systolic.isNullOrBlank()) "${patient.systolic}/${patient.diastolic} mmHg" else "N/A")
                                    DetailItemRow("Hemoglobin", if (!patient.hemoglobin.isNullOrBlank()) "${patient.hemoglobin} g/dL" else "N/A")
                                }
                                Column(modifier = Modifier.weight(1f)) {
                                    DetailItemRow("Weight", if (!patient.weightKg.isNullOrBlank()) "${patient.weightKg} kg" else "N/A")
                                    DetailItemRow("Blood Sugar", if (!patient.bloodSugar.isNullOrBlank()) "${patient.bloodSugar} mg/dL" else "N/A")
                                }
                            }
                        }
                    }

                    Card(
                        modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                        colors = CardDefaults.cardColors(containerColor = Color(0xFFF8FAFC)),
                        border = BorderStroke(1.dp, Color(0xFFE2E8F0))
                    ) {
                        Column(modifier = Modifier.padding(10.dp)) {
                            Text("📋 Clinical Background", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = Color(0xFF1E293B))
                            Spacer(modifier = Modifier.height(4.dp))
                            DetailItemRow("Medical History", patient.medicalHistory.takeIf { !it.isNullOrBlank() } ?: "No chronic conditions reported.")
                            DetailItemRow("Allergies", patient.allergies.takeIf { !it.isNullOrBlank() } ?: "No known allergies.")
                            DetailItemRow("Current Medications", patient.currentMedication.takeIf { !it.isNullOrBlank() } ?: "None reported.")
                        }
                    }
                } else {
                    // TAB 1: MEDICAL CONSULTATION EHR TIMELINE
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(vertical = 6.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("EHR Consultation History", fontWeight = FontWeight.ExtraBold, fontSize = 13.sp, color = Color(0xFF0F172A))
                        Button(
                            onClick = onAddConsultation,
                            colors = ButtonDefaults.buttonColors(containerColor = RoyalBlue),
                            contentPadding = PaddingValues(horizontal = 8.dp, vertical = 2.dp),
                            shape = RoundedCornerShape(6.dp)
                        ) {
                            Icon(Icons.Default.Add, contentDescription = null, modifier = Modifier.size(13.dp))
                            Spacer(modifier = Modifier.width(3.dp))
                            Text("+ Add Consultation", fontSize = 10.sp, fontWeight = FontWeight.Bold)
                        }
                    }

                    if (isLoadingConsultations) {
                        Box(modifier = Modifier.fillMaxWidth().height(100.dp), contentAlignment = Alignment.Center) {
                            CircularProgressIndicator(color = RoyalBlue, modifier = Modifier.size(24.dp))
                        }
                    } else if (consultations.isEmpty()) {
                        Card(
                            modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp),
                            colors = CardDefaults.cardColors(containerColor = Color(0xFFFFFBEB)),
                            border = BorderStroke(1.dp, Color(0xFFFDE68A))
                        ) {
                            Column(
                                modifier = Modifier.padding(12.dp).fillMaxWidth(),
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                Icon(Icons.Default.MedicalServices, contentDescription = null, tint = Color(0xFFD97706), modifier = Modifier.size(24.dp))
                                Spacer(modifier = Modifier.height(4.dp))
                                Text("No Consultations Recorded", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = Color(0xFF92400E))
                                Text("Tap '+ Add Consultation' above to record a new visit.", fontSize = 10.sp, color = Color(0xFFB45309))
                            }
                        }
                    } else {
                        consultations.forEach { item ->
                            ConsultationTimelineCard(
                                consultation = item,
                                onView = { onViewConsultation(item) },
                                onEdit = { onEditConsultation(item) },
                                onDelete = { onDeleteConsultation(item) }
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                        }
                    }
                }
            }
        },
        confirmButton = {
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Button(
                    onClick = onEdit,
                    colors = ButtonDefaults.buttonColors(containerColor = RoyalBlue),
                    shape = RoundedCornerShape(6.dp)
                ) {
                    Icon(Icons.Default.Edit, contentDescription = null, modifier = Modifier.size(14.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("Edit Patient", fontSize = 11.sp)
                }

                Button(
                    onClick = onDelete,
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFDC2626)),
                    shape = RoundedCornerShape(6.dp)
                ) {
                    Icon(Icons.Default.Delete, contentDescription = null, modifier = Modifier.size(14.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("Delete", fontSize = 11.sp)
                }
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Close", fontWeight = FontWeight.Bold, color = TextSecondary)
            }
        }
    )
}

@Composable
fun ConsultationTimelineCard(
    consultation: ConsultationRecord,
    onView: () -> Unit,
    onEdit: () -> Unit,
    onDelete: () -> Unit
) {
    val categoryColor = when (consultation.getDisplayCategory()) {
        "High Risk" -> Color(0xFFDC2626)
        "Follow-up Visit" -> Color(0xFFD97706)
        "Recovered" -> Color(0xFF166534)
        else -> RoyalBlue
    }

    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(8.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        border = BorderStroke(1.dp, Color(0xFFE2E8F0))
    ) {
        Column(modifier = Modifier.padding(10.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Surface(
                    shape = RoundedCornerShape(4.dp),
                    color = categoryColor.copy(alpha = 0.12f)
                ) {
                    Text(
                        text = consultation.getDisplayCategory(),
                        fontSize = 10.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = categoryColor,
                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                    )
                }

                Text(
                    text = consultation.consultationDate?.take(10) ?: "Recent Visit",
                    fontSize = 10.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = TextSecondary
                )
            }

            Spacer(modifier = Modifier.height(4.dp))

            Text(
                text = consultation.getDisplayDiagnosis(),
                fontWeight = FontWeight.Bold,
                fontSize = 13.sp,
                color = Color(0xFF0F172A)
            )

            Spacer(modifier = Modifier.height(2.dp))

            Text(
                text = "Doctor: ${consultation.doctorName ?: "Dr. Priya Sharma"}",
                fontSize = 11.sp,
                color = RoyalBlue,
                fontWeight = FontWeight.SemiBold
            )

            if (consultation.getDisplaySymptoms().isNotBlank()) {
                Spacer(modifier = Modifier.height(3.dp))
                Text(
                    text = "Symptoms: ${consultation.getDisplaySymptoms()}",
                    fontSize = 11.sp,
                    color = Color(0xFF475569)
                )
            }

            if (!consultation.medications.isNullOrBlank() || !consultation.treatment.isNullOrBlank()) {
                Spacer(modifier = Modifier.height(3.dp))
                Text(
                    text = "Rx: ${consultation.medications ?: consultation.treatment ?: ""}",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = Color(0xFF1E293B)
                )
            }

            Spacer(modifier = Modifier.height(6.dp))
            HorizontalDivider(color = Color(0xFFF1F5F9))
            Spacer(modifier = Modifier.height(4.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.End,
                verticalAlignment = Alignment.CenterVertically
            ) {
                TextButton(onClick = onView, contentPadding = PaddingValues(horizontal = 6.dp, vertical = 2.dp)) {
                    Icon(Icons.Default.Visibility, contentDescription = null, modifier = Modifier.size(12.dp), tint = RoyalBlue)
                    Spacer(modifier = Modifier.width(2.dp))
                    Text("View", fontSize = 10.sp, color = RoyalBlue, fontWeight = FontWeight.Bold)
                }

                TextButton(onClick = onEdit, contentPadding = PaddingValues(horizontal = 6.dp, vertical = 2.dp)) {
                    Icon(Icons.Default.Edit, contentDescription = null, modifier = Modifier.size(12.dp), tint = RoyalBlue)
                    Spacer(modifier = Modifier.width(2.dp))
                    Text("Edit", fontSize = 10.sp, color = RoyalBlue, fontWeight = FontWeight.Bold)
                }

                TextButton(onClick = onDelete, contentPadding = PaddingValues(horizontal = 6.dp, vertical = 2.dp)) {
                    Icon(Icons.Default.Delete, contentDescription = null, modifier = Modifier.size(12.dp), tint = Color(0xFFDC2626))
                    Spacer(modifier = Modifier.width(2.dp))
                    Text("Delete", fontSize = 10.sp, color = Color(0xFFDC2626), fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}

@Composable
fun ConsultationFormDialog(
    patient: Patient,
    initialConsultation: ConsultationRecord? = null,
    viewModel: AshaViewModel,
    onDismiss: () -> Unit,
    onSuccess: () -> Unit
) {
    var status by remember { mutableStateOf(initialConsultation?.status ?: "Routine Visit") }
    var disease by remember { mutableStateOf(initialConsultation?.disease ?: initialConsultation?.diagnosis ?: "") }
    var chiefComplaint by remember { mutableStateOf(initialConsultation?.chiefComplaint ?: initialConsultation?.symptoms ?: "") }
    var symptoms by remember { mutableStateOf(initialConsultation?.symptoms ?: "") }
    var temperature by remember { mutableStateOf(initialConsultation?.temperature ?: "") }
    var bloodPressure by remember { mutableStateOf(initialConsultation?.bloodPressure ?: "") }
    var pulseRate by remember { mutableStateOf(initialConsultation?.pulseRate ?: "") }
    var oxygenSaturation by remember { mutableStateOf(initialConsultation?.oxygenSaturation ?: "") }
    var weight by remember { mutableStateOf(initialConsultation?.weight ?: "") }
    var height by remember { mutableStateOf(initialConsultation?.height ?: "") }
    var bloodSugar by remember { mutableStateOf(initialConsultation?.bloodSugar ?: "") }
    var medications by remember { mutableStateOf(initialConsultation?.medications ?: "") }
    var treatment by remember { mutableStateOf(initialConsultation?.treatment ?: "") }
    var doctorAdvice by remember { mutableStateOf(initialConsultation?.doctorAdvice ?: "") }
    var followUpDate by remember { mutableStateOf(initialConsultation?.followUpDate ?: "") }
    var notes by remember { mutableStateOf(initialConsultation?.notes ?: "") }

    var errorMessage by remember { mutableStateOf<String?>(null) }
    var isSubmitting by remember { mutableStateOf(false) }

    val pId = patient.patientId ?: patient.id ?: ""

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(
                if (initialConsultation != null) "✏️ Edit Consultation" else "🩺 Add New Consultation",
                fontWeight = FontWeight.ExtraBold,
                color = Color(0xFF0D47A1),
                fontSize = 17.sp
            )
        },
        text = {
            Column(
                modifier = Modifier
                    .verticalScroll(rememberScrollState())
                    .padding(vertical = 4.dp)
            ) {
                WebStyleDropdown(
                    label = "Visit Category / Status *",
                    options = listOf("Routine Visit", "Follow-up Visit", "High Risk", "Recovered"),
                    selectedOption = status,
                    onOptionSelected = { status = it }
                )
                Spacer(modifier = Modifier.height(8.dp))

                OutlinedTextField(
                    value = disease,
                    onValueChange = { disease = it },
                    label = { Text("Disease / Diagnosis *") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true
                )
                Spacer(modifier = Modifier.height(8.dp))

                OutlinedTextField(
                    value = chiefComplaint,
                    onValueChange = { chiefComplaint = it },
                    label = { Text("Chief Complaint / Symptoms *") },
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(modifier = Modifier.height(8.dp))

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = temperature,
                        onValueChange = { temperature = it },
                        label = { Text("Temp (°F)") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = bloodPressure,
                        onValueChange = { bloodPressure = it },
                        label = { Text("BP (mmHg)") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                }
                Spacer(modifier = Modifier.height(8.dp))

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = weight,
                        onValueChange = { weight = it },
                        label = { Text("Weight (kg)") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = bloodSugar,
                        onValueChange = { bloodSugar = it },
                        label = { Text("Sugar (mg/dL)") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                }
                Spacer(modifier = Modifier.height(8.dp))

                OutlinedTextField(
                    value = medications,
                    onValueChange = { medications = it },
                    label = { Text("Medications / Prescription") },
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(modifier = Modifier.height(8.dp))

                OutlinedTextField(
                    value = doctorAdvice,
                    onValueChange = { doctorAdvice = it },
                    label = { Text("Doctor Advice / Instructions") },
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(modifier = Modifier.height(8.dp))

                OutlinedTextField(
                    value = followUpDate,
                    onValueChange = { followUpDate = it },
                    label = { Text("Follow-up Date (YYYY-MM-DD)") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true
                )

                errorMessage?.let { err ->
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(err, color = AlertRed, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    if (disease.isBlank()) {
                        errorMessage = "Disease / Diagnosis is required."
                        return@Button
                    }
                    if (chiefComplaint.isBlank() && symptoms.isBlank()) {
                        errorMessage = "Chief Complaint / Symptoms are required."
                        return@Button
                    }

                    isSubmitting = true
                    val data = mapOf(
                        "patientId" to pId,
                        "patientName" to patient.getDisplayName(),
                        "village" to (patient.village ?: "Sakibanda"),
                        "phone" to patient.getDisplayPhone(),
                        "age" to patient.age,
                        "gender" to (patient.gender ?: "Female"),
                        "status" to status,
                        "consultationStatus" to status,
                        "disease" to disease,
                        "diagnosis" to disease,
                        "chiefComplaint" to chiefComplaint,
                        "symptoms" to (symptoms.ifBlank { chiefComplaint }),
                        "temperature" to temperature,
                        "bloodPressure" to bloodPressure,
                        "pulseRate" to pulseRate,
                        "oxygenSaturation" to oxygenSaturation,
                        "weight" to weight,
                        "height" to height,
                        "bloodSugar" to bloodSugar,
                        "medications" to medications,
                        "prescription" to medications,
                        "treatment" to treatment,
                        "doctorAdvice" to doctorAdvice,
                        "followUpDate" to followUpDate,
                        "notes" to notes
                    )

                    if (initialConsultation != null) {
                        val cId = initialConsultation.consultationId ?: initialConsultation.id ?: ""
                        viewModel.updateConsultation(cId, pId, data, onSuccess = {
                            isSubmitting = false
                            onSuccess()
                        }, onError = { err ->
                            isSubmitting = false
                            errorMessage = err
                        })
                    } else {
                        viewModel.addConsultation(data, pId, onSuccess = {
                            isSubmitting = false
                            onSuccess()
                        }, onError = { err ->
                            isSubmitting = false
                            errorMessage = err
                        })
                    }
                },
                colors = ButtonDefaults.buttonColors(containerColor = RoyalBlue),
                enabled = !isSubmitting
            ) {
                if (isSubmitting) {
                    CircularProgressIndicator(modifier = Modifier.size(18.dp), color = Color.White)
                } else {
                    Text(if (initialConsultation != null) "Update Consultation" else "Save Consultation")
                }
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Cancel")
            }
        }
    )
}

@Composable
fun ConsultationDetailDialog(
    consultation: ConsultationRecord,
    onDismiss: () -> Unit
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Default.MedicalServices, contentDescription = null, tint = RoyalBlue)
                Spacer(modifier = Modifier.width(8.dp))
                Text("Consultation Details", fontWeight = FontWeight.Bold, fontSize = 17.sp, color = Color(0xFF0D47A1))
            }
        },
        text = {
            Column(
                modifier = Modifier
                    .verticalScroll(rememberScrollState())
                    .padding(vertical = 4.dp)
            ) {
                DetailItemRow("Visit Category", consultation.getDisplayCategory())
                DetailItemRow("Diagnosis / Disease", consultation.getDisplayDiagnosis())
                DetailItemRow("Consultation Date", consultation.consultationDate?.take(10) ?: "N/A")
                DetailItemRow("Doctor / Provider", consultation.doctorName ?: "Dr. Priya Sharma")
                DetailItemRow("Symptoms", consultation.getDisplaySymptoms())
                DetailItemRow("Vitals Summary", "Temp: ${consultation.temperature ?: "N/A"} | BP: ${consultation.bloodPressure ?: "N/A"} | Sugar: ${consultation.bloodSugar ?: "N/A"}")
                DetailItemRow("Prescription / Medications", consultation.medications.takeIf { !it.isNullOrBlank() } ?: "None")
                DetailItemRow("Doctor Advice", consultation.doctorAdvice.takeIf { !it.isNullOrBlank() } ?: "None")
                DetailItemRow("Follow-up Date", consultation.followUpDate.takeIf { !it.isNullOrBlank() } ?: "N/A")
            }
        },
        confirmButton = {
            Button(onClick = onDismiss, colors = ButtonDefaults.buttonColors(containerColor = RoyalBlue)) {
                Text("Close")
            }
        }
    )
}

@Composable
fun EditPatientDialog(
    patient: Patient,
    viewModel: AshaViewModel,
    onDismiss: () -> Unit,
    onSuccess: () -> Unit
) {
    val assignedVillages by viewModel.assignedVillages.collectAsState()
    val defaultVillages = remember { listOf("Sakibanda", "Kothapalli", "Ramapuram", "Gannavaram", "Ananthapur") }
    val villageOptions = remember(assignedVillages) {
        (assignedVillages + defaultVillages).distinct().filter { it.isNotBlank() }
    }

    var name by remember { mutableStateOf(patient.getDisplayName()) }
    var ageStr by remember { mutableStateOf(patient.age.toString()) }
    var gender by remember { mutableStateOf(patient.gender ?: "Female") }
    var village by remember { mutableStateOf(patient.village ?: villageOptions.firstOrNull() ?: "Sakibanda") }
    var phone by remember { mutableStateOf(patient.getDisplayPhone()) }
    var bloodGroup by remember { mutableStateOf(patient.bloodGroup ?: "O+") }
    var heightCm by remember { mutableStateOf(patient.heightCm ?: "") }
    var weightKg by remember { mutableStateOf(patient.weightKg ?: "") }
    var systolic by remember { mutableStateOf(patient.systolic ?: "") }
    var diastolic by remember { mutableStateOf(patient.diastolic ?: "") }
    var bloodSugar by remember { mutableStateOf(patient.bloodSugar ?: "") }
    var hemoglobin by remember { mutableStateOf(patient.hemoglobin ?: "") }
    var medicalHistory by remember { mutableStateOf(patient.medicalHistory ?: "") }
    var allergies by remember { mutableStateOf(patient.allergies ?: "") }
    var currentMedication by remember { mutableStateOf(patient.currentMedication ?: "") }
    var emergencyContact by remember { mutableStateOf(patient.emergencyContact ?: "") }

    var errorMessage by remember { mutableStateOf<String?>(null) }
    var isSubmitting by remember { mutableStateOf(false) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text("✏️ Edit Patient EHR Record", fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1), fontSize = 18.sp)
        },
        text = {
            Column(
                modifier = Modifier
                    .verticalScroll(rememberScrollState())
                    .padding(vertical = 4.dp)
            ) {
                OutlinedTextField(
                    value = name,
                    onValueChange = { name = it },
                    label = { Text("Full Name *") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true
                )
                Spacer(modifier = Modifier.height(8.dp))

                OutlinedTextField(
                    value = ageStr,
                    onValueChange = { ageStr = it },
                    label = { Text("Age *") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true
                )
                Spacer(modifier = Modifier.height(8.dp))

                WebStyleDropdown(
                    label = "Gender *",
                    options = listOf("Female", "Male", "Other"),
                    selectedOption = gender,
                    onOptionSelected = { gender = it }
                )
                Spacer(modifier = Modifier.height(8.dp))

                WebStyleDropdown(
                    label = "Village / Gram Panchayat *",
                    options = villageOptions,
                    selectedOption = if (village.isBlank()) villageOptions.firstOrNull() ?: "Sakibanda" else village,
                    onOptionSelected = { village = it }
                )
                Spacer(modifier = Modifier.height(8.dp))

                OutlinedTextField(
                    value = phone,
                    onValueChange = { phone = it },
                    label = { Text("Mobile Phone Number") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true
                )
                Spacer(modifier = Modifier.height(8.dp))

                WebStyleDropdown(
                    label = "Blood Group",
                    options = listOf("O+", "A+", "A-", "B+", "B-", "O-", "AB+", "AB-"),
                    selectedOption = bloodGroup,
                    onOptionSelected = { bloodGroup = it }
                )
                Spacer(modifier = Modifier.height(8.dp))

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = heightCm,
                        onValueChange = { heightCm = it },
                        label = { Text("Height (cm)") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = weightKg,
                        onValueChange = { weightKg = it },
                        label = { Text("Weight (kg)") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                }
                Spacer(modifier = Modifier.height(8.dp))

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = systolic,
                        onValueChange = { systolic = it },
                        label = { Text("Systolic BP") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = diastolic,
                        onValueChange = { diastolic = it },
                        label = { Text("Diastolic BP") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                }
                Spacer(modifier = Modifier.height(8.dp))

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = bloodSugar,
                        onValueChange = { bloodSugar = it },
                        label = { Text("Blood Sugar") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = hemoglobin,
                        onValueChange = { hemoglobin = it },
                        label = { Text("Hemoglobin") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                }
                Spacer(modifier = Modifier.height(8.dp))

                OutlinedTextField(
                    value = emergencyContact,
                    onValueChange = { emergencyContact = it },
                    label = { Text("Emergency Contact") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true
                )
                Spacer(modifier = Modifier.height(8.dp))

                OutlinedTextField(
                    value = medicalHistory,
                    onValueChange = { medicalHistory = it },
                    label = { Text("Medical History") },
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(modifier = Modifier.height(8.dp))

                OutlinedTextField(
                    value = allergies,
                    onValueChange = { allergies = it },
                    label = { Text("Allergies") },
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(modifier = Modifier.height(8.dp))

                OutlinedTextField(
                    value = currentMedication,
                    onValueChange = { currentMedication = it },
                    label = { Text("Current Medications") },
                    modifier = Modifier.fillMaxWidth()
                )

                errorMessage?.let { err ->
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(err, color = AlertRed, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    val parsedAge = ageStr.toIntOrNull()
                    if (name.isBlank()) {
                        errorMessage = "Full Name is required."
                        return@Button
                    }
                    if (parsedAge == null) {
                        errorMessage = "Valid numeric Age is required."
                        return@Button
                    }

                    isSubmitting = true
                    val targetId = patient.patientId ?: patient.id ?: ""
                    val updatedMap = mapOf(
                        "fullName" to name,
                        "patientName" to name,
                        "age" to parsedAge,
                        "gender" to gender,
                        "village" to village,
                        "phone" to phone,
                        "mobileNumber" to phone,
                        "bloodGroup" to bloodGroup,
                        "heightCm" to heightCm,
                        "weightKg" to weightKg,
                        "systolic" to systolic,
                        "diastolic" to diastolic,
                        "bloodSugar" to bloodSugar,
                        "hemoglobin" to hemoglobin,
                        "emergencyContact" to emergencyContact,
                        "medicalHistory" to medicalHistory,
                        "allergies" to allergies,
                        "currentMedication" to currentMedication
                    )

                    viewModel.updatePatient(
                        patientId = targetId,
                        updatedData = updatedMap,
                        onSuccess = {
                            isSubmitting = false
                            onSuccess()
                        },
                        onError = { err ->
                            isSubmitting = false
                            errorMessage = err
                        }
                    )
                },
                colors = ButtonDefaults.buttonColors(containerColor = RoyalBlue),
                enabled = !isSubmitting
            ) {
                if (isSubmitting) {
                    CircularProgressIndicator(modifier = Modifier.size(18.dp), color = Color.White)
                } else {
                    Text("Save Changes")
                }
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Cancel")
            }
        }
    )
}
