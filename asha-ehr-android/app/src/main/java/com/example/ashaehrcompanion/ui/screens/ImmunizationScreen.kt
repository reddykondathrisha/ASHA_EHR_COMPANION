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
import com.example.ashaehrcompanion.data.model.ChildRecord
import com.example.ashaehrcompanion.data.model.Patient
import com.example.ashaehrcompanion.data.model.VaccinationRecord
import com.example.ashaehrcompanion.ui.theme.*
import com.example.ashaehrcompanion.viewmodel.AshaViewModel
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.*

val LightGreenVaxBg = Color(0xFFF1F8E9)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ImmunizationScreen(
    viewModel: AshaViewModel,
    onBack: () -> Unit,
    onNavigate: (String) -> Unit
) {
    val rawVaccinations by viewModel.vaccinations.collectAsState()
    val analyticsData by viewModel.immunizationAnalytics.collectAsState()
    val childrenList by viewModel.childRecords.collectAsState()
    val patients by viewModel.patients.collectAsState()
    val isLoading by viewModel.isLoadingVaccinations.collectAsState()
    val workerId by viewModel.workerId.collectAsState()
    val isOnline by viewModel.isOnline.collectAsState()
    val assignedVillages by viewModel.assignedVillages.collectAsState()

    var searchQuery by remember { mutableStateOf("") }
    var statusFilter by remember { mutableStateOf("all") }
    var selectedVillage by remember { mutableStateOf("all") }
    var selectedVaccineFilter by remember { mutableStateOf("all") }

    var selectedRecordForDetails by remember { mutableStateOf<VaccinationRecord?>(null) }
    var recordToEdit by remember { mutableStateOf<VaccinationRecord?>(null) }
    var recordToDelete by remember { mutableStateOf<VaccinationRecord?>(null) }
    var selectedRecordForTimeline by remember { mutableStateOf<VaccinationRecord?>(null) }

    var showRecordModal by remember { mutableStateOf(false) }
    var viewMode by remember { mutableStateOf("Table") } // "Table" or "Card"

    val snackbarHostState = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()

    LaunchedEffect(Unit) {
        viewModel.fetchVaccinations(workerId)
        viewModel.fetchChildRecords(workerId)
        viewModel.fetchPatients(workerId)
    }

    // Dynamic Metrics Calculations matching Web App (calculateVaccinationMetrics)
    val totalRegistered = (rawVaccinations.mapNotNull { it.patientId ?: it.childName }.distinct().size).coerceAtLeast(childrenList.size)
    val dueTodayCount = rawVaccinations.count { it.getDisplayStatus().contains("Due Today", ignoreCase = true) }
    val upcomingCount = rawVaccinations.count { it.getDisplayStatus().contains("Upcoming", ignoreCase = true) || it.getDisplayStatus().contains("Pending", ignoreCase = true) }
    val completedDosesCount = rawVaccinations.count { it.getDisplayStatus().contains("Completed", ignoreCase = true) || it.getDisplayStatus().contains("Given", ignoreCase = true) }
    val overdueCount = rawVaccinations.count { it.getDisplayStatus().contains("Overdue", ignoreCase = true) || it.getDisplayStatus().contains("Missed", ignoreCase = true) }
    val fullyImmunizedCount = rawVaccinations.count { (it.vaccineStage ?: "").contains("5 Years", ignoreCase = true) || (it.vaccineStage ?: "").contains("Full", ignoreCase = true) }

    // Multi-field Filter Logic matching Web App
    val filteredVaccinations = remember(rawVaccinations, searchQuery, statusFilter, selectedVillage, selectedVaccineFilter) {
        rawVaccinations.filter { v ->
            val q = searchQuery.lowercase().trim()
            val vId = v.getDisplayId().lowercase()
            val childName = v.getDisplayName().lowercase()
            val motherName = (v.patientName ?: "").lowercase()
            val village = (v.village ?: "").lowercase()
            val vaccineName = v.getDisplayVaccine().lowercase()

            val matchesSearch = q.isBlank() || vId.contains(q) || childName.contains(q) || motherName.contains(q) || village.contains(q) || vaccineName.contains(q)

            val st = v.getDisplayStatus().lowercase()
            val matchesStatus = when (statusFilter) {
                "completed" -> st.contains("completed") || st.contains("given")
                "duetoday" -> st.contains("due today")
                "overdue" -> st.contains("overdue") || st.contains("missed")
                "upcoming" -> st.contains("upcoming") || st.contains("pending")
                else -> true
            }

            val matchesVillage = selectedVillage == "all" || village == selectedVillage.lowercase()
            val matchesVaccine = selectedVaccineFilter == "all" || vaccineName.contains(selectedVaccineFilter.lowercase())

            matchesSearch && matchesStatus && matchesVillage && matchesVaccine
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
            // Online Status Banner Card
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
                            text = if (isOnline) "● Online + Sub-Center" else "● Offline",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold,
                            color = if (isOnline) Color(0xFF2E7D32) else Color(0xFFE53935)
                        )
                        Text(
                            text = if (isOnline) "UIP immunization registry synchronized" else "Changes saved locally",
                            fontSize = 10.sp,
                            color = TextSecondary
                        )
                    }
                }
            }

            // Top Header Card matching Web App (VaccinationHeader.js)
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 14.dp),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    // Navigation & Record Action Row
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        OutlinedButton(
                            onClick = onBack,
                            shape = RoundedCornerShape(8.dp),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = RoyalBlue)
                        ) {
                            Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Dashboard", modifier = Modifier.size(14.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Dashboard", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }

                        Button(
                            onClick = {
                                recordToEdit = null
                                showRecordModal = true
                            },
                            shape = RoundedCornerShape(10.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = RoyalBlue),
                            contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp)
                        ) {
                            Icon(Icons.Default.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Record Vaccination", fontSize = 12.sp, fontWeight = FontWeight.Bold, maxLines = 1)
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    // Title Block & Program Badge
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Surface(
                            modifier = Modifier.size(48.dp),
                            shape = RoundedCornerShape(12.dp),
                            color = Color(0xFFE3F2FD)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(Icons.Default.Security, contentDescription = null, tint = RoyalBlue, modifier = Modifier.size(24.dp))
                            }
                        }
                        Spacer(modifier = Modifier.width(12.dp))
                        Column {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Surface(shape = RoundedCornerShape(6.dp), color = Color(0xFFE3F2FD)) {
                                    Text("NHM UIP PROGRAM", fontSize = 10.sp, fontWeight = FontWeight.ExtraBold, color = RoyalBlue, modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp))
                                }
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("Worker ID: ${workerId.ifBlank { "ASH-1001" }}", fontSize = 11.sp, color = TextSecondary)
                            }
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = "Immunization Management",
                                fontSize = 20.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = Color(0xFF0D47A1)
                            )
                            Text(
                                text = "Track pediatric vaccination schedules, due dates, completed doses, and UIP timelines.",
                                fontSize = 11.sp,
                                color = TextSecondary,
                                maxLines = 1
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    // Secondary Action Buttons Row (Refresh, PDF, Excel)
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        OutlinedButton(
                            onClick = {
                                viewModel.fetchVaccinations(workerId)
                                scope.launch {
                                    snackbarHostState.showSnackbar("Refreshing immunization registry...")
                                }
                            },
                            shape = RoundedCornerShape(8.dp),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 5.dp),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = RoyalBlue)
                        ) {
                            Icon(Icons.Default.Refresh, contentDescription = null, modifier = Modifier.size(14.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Refresh", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                        }

                        OutlinedButton(
                            onClick = { onNavigate("reports") },
                            shape = RoundedCornerShape(8.dp),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 5.dp),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = RoyalBlue)
                        ) {
                            Icon(Icons.Default.PictureAsPdf, contentDescription = null, modifier = Modifier.size(14.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("PDF Report", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                        }

                        OutlinedButton(
                            onClick = { onNavigate("reports") },
                            shape = RoundedCornerShape(8.dp),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 5.dp),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = Color(0xFF2E7D32))
                        ) {
                            Icon(Icons.Default.FileDownload, contentDescription = null, modifier = Modifier.size(14.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Excel Export", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }

            // 6 Stat Cards Row matching Web App (VaccinationStatCards.js)
            LazyRow(
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.padding(bottom = 14.dp)
            ) {
                item {
                    WebVaccinationStatCard(
                        title = "Total Children Registered",
                        count = totalRegistered,
                        subtitle = "Child health baseline cohort",
                        accentColor = RoyalBlue,
                        icon = Icons.Default.People
                    )
                }
                item {
                    WebVaccinationStatCard(
                        title = "Vaccinations Due Today",
                        count = dueTodayCount,
                        subtitle = "Action required today",
                        accentColor = WarmOrange,
                        icon = Icons.Default.Schedule
                    )
                }
                item {
                    WebVaccinationStatCard(
                        title = "Upcoming Vaccinations",
                        count = upcomingCount,
                        subtitle = "Scheduled in next 30 days",
                        accentColor = Color(0xFF00ACC1),
                        icon = Icons.Default.CalendarToday
                    )
                }
                item {
                    WebVaccinationStatCard(
                        title = "Completed Doses",
                        count = completedDosesCount,
                        subtitle = "Successfully administered",
                        accentColor = EmeraldGreen,
                        icon = Icons.Default.CheckCircle
                    )
                }
                item {
                    WebVaccinationStatCard(
                        title = "Overdue / Missed",
                        count = overdueCount,
                        subtitle = "High risk dropout gap",
                        accentColor = AlertRed,
                        icon = Icons.Default.Warning
                    )
                }
                item {
                    WebVaccinationStatCard(
                        title = "Fully Immunized Children",
                        count = fullyImmunizedCount,
                        subtitle = "Completed UIP full cycle",
                        accentColor = Color(0xFF7B1FA2),
                        icon = Icons.Default.Verified
                    )
                }
            }

            // 3 Quick Alert Reminder Cards Row matching Web App (VaccinationReminders.js)
            Column(
                verticalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.padding(bottom = 14.dp)
            ) {
                // Card 1: Vaccines Due Today
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(10.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    border = BorderStroke(1.dp, WarmOrange.copy(alpha = 0.3f))
                ) {
                    Row(
                        modifier = Modifier.padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Surface(modifier = Modifier.size(32.dp), shape = RoundedCornerShape(6.dp), color = WarmOrange.copy(alpha = 0.12f)) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(Icons.Default.Schedule, contentDescription = null, tint = WarmOrange, modifier = Modifier.size(16.dp))
                            }
                        }
                        Spacer(modifier = Modifier.width(10.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text("Vaccines Due Today", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                            Text(
                                if (dueTodayCount > 0) "$dueTodayCount vaccination doses due for village children today." else "✓ No vaccination doses due today.",
                                fontSize = 11.sp,
                                color = TextSecondary
                            )
                        }
                        Surface(shape = RoundedCornerShape(10.dp), color = WarmOrange) {
                            Text("$dueTodayCount", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color.White, modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp))
                        }
                    }
                }

                // Card 2: Overdue & Missed Doses
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(10.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    border = BorderStroke(1.dp, AlertRed.copy(alpha = 0.3f))
                ) {
                    Row(
                        modifier = Modifier.padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Surface(modifier = Modifier.size(32.dp), shape = RoundedCornerShape(6.dp), color = AlertRed.copy(alpha = 0.12f)) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(Icons.Default.Warning, contentDescription = null, tint = AlertRed, modifier = Modifier.size(16.dp))
                            }
                        }
                        Spacer(modifier = Modifier.width(10.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text("Overdue & Missed Doses", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                            Text(
                                if (overdueCount > 0) "$overdueCount overdue doses require immediate catch-up!" else "✓ Zero overdue vaccination doses! Excellent coverage.",
                                fontSize = 11.sp,
                                color = TextSecondary
                            )
                        }
                        Surface(shape = RoundedCornerShape(10.dp), color = AlertRed) {
                            Text("$overdueCount", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color.White, modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp))
                        }
                    }
                }

                // Card 3: Upcoming Schedule
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(10.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    border = BorderStroke(1.dp, Color(0xFF00ACC1).copy(alpha = 0.3f))
                ) {
                    Row(
                        modifier = Modifier.padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Surface(modifier = Modifier.size(32.dp), shape = RoundedCornerShape(6.dp), color = Color(0xFF00ACC1).copy(alpha = 0.12f)) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(Icons.Default.CalendarToday, contentDescription = null, tint = Color(0xFF00ACC1), modifier = Modifier.size(16.dp))
                            }
                        }
                        Spacer(modifier = Modifier.width(10.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text("Upcoming Schedule", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                            Text(
                                if (upcomingCount > 0) "$upcomingCount doses scheduled in next 30 days." else "🔔 No upcoming vaccinations scheduled.",
                                fontSize = 11.sp,
                                color = TextSecondary
                            )
                        }
                        Surface(shape = RoundedCornerShape(10.dp), color = Color(0xFF00ACC1)) {
                            Text("$upcomingCount", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color.White, modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp))
                        }
                    }
                }
            }

            // 4 Web Analytics Breakdown Cards (Status, Monthly Trend, Vaccine Types, Village Coverage)
            AndroidVaccinationCharts(
                vaccinations = rawVaccinations,
                assignedVillages = assignedVillages,
                analytics = analyticsData
            )

            // Table Toolbar Card matching Web App (VaccinationTable.js)
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 14.dp),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text("📋", fontSize = 16.sp)
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Child Immunization Registry Records", fontSize = 14.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                        }

                        Surface(shape = RoundedCornerShape(6.dp), color = Color(0xFFE3F2FD)) {
                            Text("Showing ${filteredVaccinations.size} of ${rawVaccinations.size} Records", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = RoyalBlue, modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp))
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    OutlinedTextField(
                        value = searchQuery,
                        onValueChange = { searchQuery = it },
                        modifier = Modifier.fillMaxWidth(),
                        placeholder = { Text("Search Child Name, Child ID, Mother Name, Village...", fontSize = 13.sp) },
                        leadingIcon = { Icon(Icons.Default.Search, contentDescription = "Search", tint = RoyalBlue) },
                        trailingIcon = {
                            if (searchQuery.isNotEmpty()) {
                                IconButton(onClick = { searchQuery = "" }) {
                                    Icon(Icons.Default.Clear, contentDescription = "Clear", tint = Color.Gray)
                                }
                            }
                        },
                        shape = RoundedCornerShape(10.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedContainerColor = Color(0xFFFAFAFA),
                            unfocusedContainerColor = Color(0xFFFAFAFA),
                            focusedBorderColor = RoyalBlue
                        ),
                        singleLine = true
                    )

                    Spacer(modifier = Modifier.height(10.dp))

                    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        item {
                            FilterChip(
                                selected = statusFilter == "all",
                                onClick = { statusFilter = "all" },
                                label = { Text("All Statuses") }
                            )
                        }
                        item {
                            FilterChip(
                                selected = statusFilter == "completed",
                                onClick = { statusFilter = if (statusFilter == "completed") "all" else "completed" },
                                label = { Text("Completed Doses 🟢") }
                            )
                        }
                        item {
                            FilterChip(
                                selected = statusFilter == "duetoday",
                                onClick = { statusFilter = if (statusFilter == "duetoday") "all" else "duetoday" },
                                label = { Text("Due Today 🟠") }
                            )
                        }
                        item {
                            FilterChip(
                                selected = statusFilter == "overdue",
                                onClick = { statusFilter = if (statusFilter == "overdue") "all" else "overdue" },
                                label = { Text("Overdue 🔴") }
                            )
                        }
                    }
                }
            }

            // View Mode Header & Registry Data Table
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 8.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Registry Directory (${filteredVaccinations.size})",
                    fontSize = 15.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = Color(0xFF0D47A1)
                )

                Row(verticalAlignment = Alignment.CenterVertically) {
                    FilterChip(
                        selected = viewMode == "Table",
                        onClick = { viewMode = "Table" },
                        label = { Text("Table") },
                        leadingIcon = { Icon(Icons.Default.TableChart, contentDescription = null, modifier = Modifier.size(14.dp)) }
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    FilterChip(
                        selected = viewMode == "Card",
                        onClick = { viewMode = "Card" },
                        label = { Text("Card") },
                        leadingIcon = { Icon(Icons.Default.ViewAgenda, contentDescription = null, modifier = Modifier.size(14.dp)) }
                    )
                }
            }

            // Main Registry Container Card
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                elevation = CardDefaults.cardElevation(defaultElevation = 3.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    if (isLoading) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(200.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                CircularProgressIndicator(color = RoyalBlue)
                                Spacer(modifier = Modifier.height(12.dp))
                                Text("Loading Immunization Registry...", fontSize = 13.sp, color = RoyalBlue, fontWeight = FontWeight.Bold)
                            }
                        }
                    } else if (rawVaccinations.isEmpty()) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 40.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Text("No Vaccination Records Available", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0D47A1))
                                Spacer(modifier = Modifier.height(6.dp))
                                Text("No immunization records recorded in MongoDB.", fontSize = 13.sp, color = Color(0xFF78909C))
                                Spacer(modifier = Modifier.height(14.dp))
                                Button(
                                    onClick = { showRecordModal = true },
                                    colors = ButtonDefaults.buttonColors(containerColor = RoyalBlue)
                                ) {
                                    Icon(Icons.Default.Add, contentDescription = null)
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text("Record First Vaccination")
                                }
                            }
                        }
                    } else if (filteredVaccinations.isEmpty()) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 32.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Text("No matching vaccination records found.", fontSize = 16.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0D47A1))
                                Spacer(modifier = Modifier.height(6.dp))
                                Text("No immunization records match your active search filter.", fontSize = 13.sp, color = Color(0xFF78909C))
                            }
                        }
                    } else if (viewMode == "Table") {
                        // Web Table Layout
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
                                        Text("VACCINATION ID", modifier = Modifier.width(120.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("CHILD NAME", modifier = Modifier.width(150.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("MOTHER NAME", modifier = Modifier.width(140.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("VILLAGE", modifier = Modifier.width(110.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("VACCINE STAGE", modifier = Modifier.width(110.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("VACCINE NAME", modifier = Modifier.width(130.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("VAX DATE", modifier = Modifier.width(100.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("DUE DATE", modifier = Modifier.width(100.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("STATUS", modifier = Modifier.width(110.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                        Text("ACTIONS", modifier = Modifier.width(220.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                    }

                                    HorizontalDivider(color = Color(0xFFE0E0E0))

                                    filteredVaccinations.forEach { record ->
                                        Row(
                                            modifier = Modifier
                                                .clickable { selectedRecordForDetails = record }
                                                .padding(vertical = 10.dp, horizontal = 8.dp),
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Text(record.getDisplayId(), modifier = Modifier.width(120.dp), fontSize = 12.sp, fontWeight = FontWeight.Bold, color = DeepPurple)

                                            Row(modifier = Modifier.width(150.dp), verticalAlignment = Alignment.CenterVertically) {
                                                Surface(modifier = Modifier.size(26.dp), shape = CircleShape, color = RoyalBlue) {
                                                    Box(contentAlignment = Alignment.Center) {
                                                        Text(record.getDisplayName().take(1).uppercase(), color = Color.White, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                                                    }
                                                }
                                                Spacer(modifier = Modifier.width(8.dp))
                                                Text(record.getDisplayName(), fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0D47A1))
                                            }

                                            Text(record.patientName ?: "Sunita Devi", modifier = Modifier.width(140.dp), fontSize = 12.sp, color = Color(0xFF37474F))
                                            Text(record.village ?: "Sakibanda", modifier = Modifier.width(110.dp), fontSize = 12.sp, color = Color(0xFF37474F))
                                            Text(record.vaccineStage ?: "At Birth", modifier = Modifier.width(110.dp), fontSize = 12.sp, color = Color(0xFF37474F))
                                            Text(record.getDisplayVaccine(), modifier = Modifier.width(130.dp), fontSize = 12.sp, fontWeight = FontWeight.Bold, color = RoyalBlue)
                                            Text(record.vaccinationDate ?: record.administeredDate ?: "N/A", modifier = Modifier.width(100.dp), fontSize = 11.sp, color = TextSecondary)
                                            Text(record.nextDueDate ?: "N/A", modifier = Modifier.width(100.dp), fontSize = 11.sp, fontWeight = FontWeight.Bold, color = RoyalBlue)

                                            val statusColor = when (record.getDisplayStatus().lowercase()) {
                                                "completed", "given" -> EmeraldGreen
                                                "due today" -> WarmOrange
                                                "overdue" -> AlertRed
                                                else -> RoyalBlue
                                            }

                                            Box(modifier = Modifier.width(110.dp)) {
                                                Surface(shape = RoundedCornerShape(8.dp), color = statusColor.copy(alpha = 0.12f)) {
                                                    Text(
                                                        text = record.getDisplayStatus(),
                                                        fontSize = 10.sp,
                                                        fontWeight = FontWeight.ExtraBold,
                                                        color = statusColor,
                                                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 3.dp)
                                                    )
                                                }
                                            }

                                            // Action Buttons
                                            Row(
                                                modifier = Modifier.width(300.dp),
                                                horizontalArrangement = Arrangement.spacedBy(4.dp),
                                                verticalAlignment = Alignment.CenterVertically
                                            ) {
                                                Surface(
                                                    modifier = Modifier
                                                        .clip(RoundedCornerShape(6.dp))
                                                        .clickable { selectedRecordForDetails = record },
                                                    color = Color(0xFFE3F2FD)
                                                ) {
                                                    Row(modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                                                        Icon(Icons.Default.Visibility, contentDescription = "View", tint = RoyalBlue, modifier = Modifier.size(13.dp))
                                                        Spacer(modifier = Modifier.width(3.dp))
                                                        Text("View", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = RoyalBlue)
                                                    }
                                                }

                                                Surface(
                                                    modifier = Modifier
                                                        .clip(RoundedCornerShape(6.dp))
                                                        .border(1.dp, Color(0xFFBBDEFB), RoundedCornerShape(6.dp))
                                                        .clickable { selectedRecordForTimeline = record },
                                                    color = Color(0xFFE8EAF6)
                                                ) {
                                                    Row(modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                                                        Icon(Icons.Default.Security, contentDescription = "Timeline", tint = Color(0xFF283593), modifier = Modifier.size(13.dp))
                                                        Spacer(modifier = Modifier.width(3.dp))
                                                        Text("Timeline", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF283593))
                                                    }
                                                }

                                                Surface(
                                                    modifier = Modifier
                                                        .clip(RoundedCornerShape(6.dp))
                                                        .border(1.dp, Color(0xFFCFD8DC), RoundedCornerShape(6.dp))
                                                        .clickable {
                                                            recordToEdit = record
                                                            showRecordModal = true
                                                        },
                                                    color = Color.White
                                                ) {
                                                    Row(modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                                                        Icon(Icons.Default.Edit, contentDescription = "Edit", tint = RoyalBlue, modifier = Modifier.size(13.dp))
                                                        Spacer(modifier = Modifier.width(3.dp))
                                                        Text("Edit", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = RoyalBlue)
                                                    }
                                                }

                                                Surface(
                                                    modifier = Modifier
                                                        .clip(RoundedCornerShape(6.dp))
                                                        .border(1.dp, Color(0xFFFFCDD2), RoundedCornerShape(6.dp))
                                                        .clickable { recordToDelete = record },
                                                    color = Color(0xFFFFEBEE)
                                                ) {
                                                    Row(modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp), verticalAlignment = Alignment.CenterVertically) {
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
                            filteredVaccinations.forEach { record ->
                                WebStyleVaccinationCard(
                                    record = record,
                                    onView = { selectedRecordForDetails = record },
                                    onTimeline = { selectedRecordForTimeline = record },
                                    onEdit = {
                                        recordToEdit = record
                                        showRecordModal = true
                                    },
                                    onDelete = { recordToDelete = record }
                                )
                            }
                        }
                    }
                }
            }
        }
    }

    // View Details Modal Dialog
    selectedRecordForDetails?.let { record ->
        VaccinationDetailsModal(
            record = record,
            onDismiss = { selectedRecordForDetails = null },
            onEdit = {
                selectedRecordForDetails = null
                recordToEdit = record
                showRecordModal = true
            }
        )
    }

    // Vaccination Timeline Modal Dialog
    selectedRecordForTimeline?.let { record ->
        VaccinationTimelineModal(
            record = record,
            allVaccinations = rawVaccinations,
            onDismiss = { selectedRecordForTimeline = null }
        )
    }

    // Delete Confirmation Modal
    recordToDelete?.let { record ->
        AlertDialog(
            onDismissRequest = { recordToDelete = null },
            title = {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Default.Warning, contentDescription = null, tint = AlertRed)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Delete Immunization Record", fontWeight = FontWeight.Bold, fontSize = 18.sp, color = AlertRed)
                }
            },
            text = {
                Text(
                    "Are you sure you want to delete the vaccination record for ${record.getDisplayName()} (${record.getDisplayVaccine()})?\n\nThis action cannot be undone.",
                    fontSize = 14.sp,
                    color = TextSecondary
                )
            },
            confirmButton = {
                Button(
                    onClick = {
                        val vId = record.getDisplayId()
                        viewModel.deleteVaccinationRecord(
                            vaccinationId = vId,
                            onSuccess = {
                                recordToDelete = null
                                scope.launch {
                                    snackbarHostState.showSnackbar("Vaccination record deleted successfully.")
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
                TextButton(onClick = { recordToDelete = null }) {
                    Text("Cancel")
                }
            }
        )
    }

    // Record Child Vaccination Modal (Matching exact Web Screenshots 4 & 5)
    if (showRecordModal) {
        FullWebVaccinationFormModal(
            recordToEdit = recordToEdit,
            viewModel = viewModel,
            childrenList = childrenList,
            patients = patients,
            onDismiss = {
                showRecordModal = false
                recordToEdit = null
            },
            onSuccess = { msg ->
                showRecordModal = false
                recordToEdit = null
                scope.launch {
                    snackbarHostState.showSnackbar(msg)
                }
            }
        )
    }
}

@Composable
fun WebVaccinationStatCard(
    title: String,
    count: Int,
    subtitle: String,
    accentColor: Color,
    icon: androidx.compose.ui.graphics.vector.ImageVector
) {
    Card(
        modifier = Modifier
            .width(185.dp)
            .height(115.dp),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
        border = BorderStroke(1.dp, Color(0xFFECEFF1))
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(12.dp),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(text = title, fontSize = 10.sp, fontWeight = FontWeight.ExtraBold, color = TextSecondary)
                Surface(
                    modifier = Modifier.size(28.dp),
                    shape = RoundedCornerShape(6.dp),
                    color = accentColor.copy(alpha = 0.12f)
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(icon, contentDescription = null, tint = accentColor, modifier = Modifier.size(14.dp))
                    }
                }
            }

            Column {
                Text(text = "$count", fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, color = accentColor)
                Text(text = subtitle, fontSize = 9.5.sp, color = TextSecondary, maxLines = 1)
            }
        }
    }
}

@Composable
fun WebStyleVaccinationCard(
    record: VaccinationRecord,
    onView: () -> Unit,
    onTimeline: () -> Unit,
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
                Surface(
                    modifier = Modifier.size(36.dp),
                    shape = CircleShape,
                    color = RoyalBlue
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(Icons.Default.Security, contentDescription = null, tint = Color.White, modifier = Modifier.size(18.dp))
                    }
                }

                Spacer(modifier = Modifier.width(10.dp))

                Column(modifier = Modifier.weight(1f)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(record.getDisplayName(), fontSize = 15.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                        Spacer(modifier = Modifier.width(6.dp))
                        Surface(shape = RoundedCornerShape(6.dp), color = Color(0xFFF3E5F5)) {
                            Text(record.getDisplayId(), fontSize = 10.sp, fontWeight = FontWeight.Bold, color = DeepPurple, modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp))
                        }
                    }

                    Spacer(modifier = Modifier.height(4.dp))
                    Text("Vaccine: ${record.getDisplayVaccine()} (${record.vaccineStage ?: "At Birth"})", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = RoyalBlue)
                    Text("Due Date: ${record.nextDueDate ?: "N/A"} • Mother: ${record.patientName ?: "Sunita Devi"}", fontSize = 11.sp, color = TextSecondary)
                }

                val statusColor = when (record.getDisplayStatus().lowercase()) {
                    "completed", "given" -> EmeraldGreen
                    "due today" -> WarmOrange
                    "overdue" -> AlertRed
                    else -> RoyalBlue
                }

                Surface(shape = RoundedCornerShape(8.dp), color = statusColor.copy(alpha = 0.12f)) {
                    Text(
                        text = record.getDisplayStatus(),
                        fontSize = 10.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = statusColor,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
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
                    Row(modifier = Modifier.padding(horizontal = 8.dp, vertical = 5.dp), verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Default.Visibility, contentDescription = "View", tint = RoyalBlue, modifier = Modifier.size(13.dp))
                        Spacer(modifier = Modifier.width(3.dp))
                        Text("View", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = RoyalBlue)
                    }
                }

                Spacer(modifier = Modifier.width(5.dp))

                Surface(
                    modifier = Modifier
                        .clip(RoundedCornerShape(6.dp))
                        .border(1.dp, Color(0xFFBBDEFB), RoundedCornerShape(6.dp))
                        .clickable { onTimeline() },
                    color = Color(0xFFE8EAF6)
                ) {
                    Row(modifier = Modifier.padding(horizontal = 8.dp, vertical = 5.dp), verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Default.Security, contentDescription = "Timeline", tint = Color(0xFF283593), modifier = Modifier.size(13.dp))
                        Spacer(modifier = Modifier.width(3.dp))
                        Text("Timeline", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF283593))
                    }
                }

                Spacer(modifier = Modifier.width(5.dp))

                Surface(
                    modifier = Modifier
                        .clip(RoundedCornerShape(6.dp))
                        .border(1.dp, Color(0xFFCFD8DC), RoundedCornerShape(6.dp))
                        .clickable { onEdit() },
                    color = Color.White
                ) {
                    Row(modifier = Modifier.padding(horizontal = 8.dp, vertical = 5.dp), verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Default.Edit, contentDescription = "Edit", tint = RoyalBlue, modifier = Modifier.size(13.dp))
                        Spacer(modifier = Modifier.width(3.dp))
                        Text("Edit", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = RoyalBlue)
                    }
                }

                Spacer(modifier = Modifier.width(5.dp))

                Surface(
                    modifier = Modifier
                        .clip(RoundedCornerShape(6.dp))
                        .border(1.dp, Color(0xFFFFCDD2), RoundedCornerShape(6.dp))
                        .clickable { onDelete() },
                    color = Color(0xFFFFEBEE)
                ) {
                    Row(modifier = Modifier.padding(horizontal = 8.dp, vertical = 5.dp), verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Default.Delete, contentDescription = "Delete", tint = Color(0xFFD32F2F), modifier = Modifier.size(13.dp))
                        Spacer(modifier = Modifier.width(3.dp))
                        Text("Delete", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFFD32F2F))
                    }
                }
            }
        }
    }
}

// Full Web Record Child Vaccination Form Modal (Matching exact Web Screenshots 4 & 5)
// Reusable Dropdown Form Component for Android Material 3
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AshaFormDropdown(
    label: String,
    selectedValue: String,
    options: List<String>,
    onOptionSelected: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    var expanded by remember { mutableStateOf(false) }

    Box(modifier = modifier) {
        OutlinedTextField(
            value = selectedValue,
            onValueChange = {},
            readOnly = true,
            label = { Text(label, fontSize = 11.sp) },
            trailingIcon = {
                IconButton(onClick = { expanded = !expanded }) {
                    Icon(
                        imageVector = if (expanded) Icons.Default.ArrowDropUp else Icons.Default.ArrowDropDown,
                        contentDescription = label
                    )
                }
            },
            modifier = Modifier
                .fillMaxWidth()
                .clickable { expanded = !expanded },
            singleLine = true
        )

        DropdownMenu(
            expanded = expanded,
            onDismissRequest = { expanded = false },
            modifier = Modifier.fillMaxWidth(0.85f)
        ) {
            options.forEach { option ->
                DropdownMenuItem(
                    text = { Text(option, fontSize = 12.5.sp, fontWeight = if (option == selectedValue) FontWeight.Bold else FontWeight.Normal) },
                    onClick = {
                        onOptionSelected(option)
                        expanded = false
                    }
                )
            }
        }
    }
}

val UIP_STAGE_VACCINES = mapOf(
    "At Birth" to listOf("BCG (Single Dose at Birth)", "OPV 0", "Hepatitis B (Birth Dose)"),
    "6 Weeks" to listOf("Pentavalent 1", "OPV 1", "IPV 1", "Rotavirus 1"),
    "10 Weeks" to listOf("Pentavalent 2", "OPV 2", "Rotavirus 2"),
    "14 Weeks" to listOf("Pentavalent 3", "OPV 3", "IPV 2", "Rotavirus 3"),
    "9 Months" to listOf("MR 1 (Measles-Rubella)", "JE 1 (Japanese Encephalitis)", "Vitamin A (1st Dose)"),
    "16-24 Months" to listOf("MR 2", "JE 2", "DPT Booster 1", "OPV Booster"),
    "5-6 Years" to listOf("DPT Booster 2")
)

val UIP_STAGES_LIST = listOf("At Birth", "6 Weeks", "10 Weeks", "14 Weeks", "9 Months", "16-24 Months", "5-6 Years")
val GENDER_LIST = listOf("Male", "Female", "Other")
val VAX_STATUS_LIST = listOf("Upcoming", "Due Today", "Overdue", "Completed")

// Full Web Record Child Vaccination Form Modal (Matching exact Web Functionality & Dropdowns)
@Composable
fun FullWebVaccinationFormModal(
    recordToEdit: VaccinationRecord? = null,
    viewModel: AshaViewModel,
    childrenList: List<ChildRecord>,
    patients: List<Patient>,
    onDismiss: () -> Unit,
    onSuccess: (String) -> Unit
) {
    val isEditMode = recordToEdit != null

    var selectedChildId by remember { mutableStateOf(recordToEdit?.getDisplayChildId() ?: "") }
    var childName by remember { mutableStateOf(recordToEdit?.getDisplayName() ?: "") }
    var childPatientId by remember { mutableStateOf(recordToEdit?.getDisplayChildId() ?: "") }
    var motherName by remember { mutableStateOf(recordToEdit?.getDisplayMotherName() ?: "") }
    var dob by remember { mutableStateOf(recordToEdit?.getDisplayDob() ?: "") }
    var childAge by remember { mutableStateOf(recordToEdit?.getDisplayAge() ?: "") }
    var village by remember { mutableStateOf(recordToEdit?.getDisplayVillage() ?: "Sakibanda") }
    var gender by remember { mutableStateOf(recordToEdit?.getDisplayGender() ?: "Male") }

    var vaxStage by remember { mutableStateOf(recordToEdit?.getDisplayStage() ?: "At Birth") }
    var vaccineName by remember { mutableStateOf(recordToEdit?.getDisplayVaccine() ?: "BCG (Single Dose at Birth)") }

    var dueDate by remember { mutableStateOf(recordToEdit?.getDisplayDueDate().orEmpty().ifEmpty { SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date()) }) }
    var adminDate by remember { mutableStateOf(recordToEdit?.getDisplayAdministeredDate() ?: "") }
    var status by remember { mutableStateOf(recordToEdit?.getDisplayStatus() ?: "Upcoming") }
    var phcCenter by remember { mutableStateOf(recordToEdit?.getDisplayHealthCenter() ?: "Sakibanda Primary Health Center (PHC)") }
    var batchNo by remember { mutableStateOf(recordToEdit?.getDisplayBatchNumber() ?: "VAC-2026-88B") }
    var adminBy by remember { mutableStateOf(recordToEdit?.getDisplayAdministeredBy() ?: "ASHA Worker Radhika") }
    var remarks by remember { mutableStateOf(recordToEdit?.getDisplayRemarks() ?: "") }

    var childSearchQuery by remember { mutableStateOf("") }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    var isSubmitting by remember { mutableStateOf(false) }

    // Dynamic Vaccines for current selected Stage
    val availableVaccines = remember(vaxStage) {
        UIP_STAGE_VACCINES[vaxStage] ?: listOf("Pentavalent 1")
    }

    // Filter children based on search query
    val filteredChildren = remember(childrenList, childSearchQuery) {
        if (childSearchQuery.isBlank()) childrenList
        else {
            val q = childSearchQuery.lowercase().trim()
            childrenList.filter { c ->
                val name = c.getDisplayName().lowercase()
                val id = c.getDisplayId().lowercase()
                val v = (c.village ?: "").lowercase()
                val m = c.getDisplayMother().lowercase()
                name.contains(q) || id.contains(q) || v.contains(q) || m.contains(q)
            }
        }
    }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                color = Color.White,
                shape = RoundedCornerShape(topStart = 14.dp, topEnd = 14.dp)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = if (isEditMode) "Edit Immunization Record" else "Record Child Vaccination",
                        fontSize = 18.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = Color(0xFF0D47A1)
                    )

                    IconButton(onClick = onDismiss, modifier = Modifier.size(24.dp)) {
                        Icon(Icons.Default.Close, contentDescription = "Close", tint = Color.Gray)
                    }
                }
            }
        },
        text = {
            Column(
                modifier = Modifier
                    .verticalScroll(rememberScrollState())
                    .padding(vertical = 4.dp)
            ) {
                // Select Child Search Box & Dropdown Selector matching Web
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(10.dp),
                    color = Color(0xFFF4F8FC),
                    border = BorderStroke(1.dp, Color(0xFFE3F2FD))
                ) {
                    Column(modifier = Modifier.padding(10.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Default.PersonSearch, contentDescription = null, tint = RoyalBlue, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Select Child from Registered Registry", fontSize = 12.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                        }

                        Spacer(modifier = Modifier.height(6.dp))

                        OutlinedTextField(
                            value = childSearchQuery,
                            onValueChange = { childSearchQuery = it },
                            placeholder = { Text("Type name, ID or village to search...", fontSize = 11.5.sp) },
                            leadingIcon = { Icon(Icons.Default.Search, contentDescription = null, modifier = Modifier.size(16.dp)) },
                            modifier = Modifier.fillMaxWidth(),
                            singleLine = true
                        )

                        Spacer(modifier = Modifier.height(6.dp))

                        if (filteredChildren.isNotEmpty()) {
                            Column(modifier = Modifier.heightIn(max = 130.dp).verticalScroll(rememberScrollState())) {
                                filteredChildren.take(8).forEach { c ->
                                    val cid = c.getDisplayId()
                                    val isSelected = selectedChildId == cid
                                    val onSelectChild = {
                                        selectedChildId = cid
                                        childName = c.getDisplayName()
                                        childPatientId = cid
                                        motherName = c.getDisplayMother()
                                        village = c.village ?: "Sakibanda"
                                        gender = c.gender ?: "Male"
                                        dob = c.dob ?: ""
                                        childAge = if (c.age > 0) "${c.age} Months" else "6 Weeks"
                                        vaxStage = c.vaccinationStage ?: c.nextVaccine ?: "6 Weeks"
                                        val stageVac = UIP_STAGE_VACCINES[vaxStage] ?: listOf("Pentavalent 1")
                                        vaccineName = stageVac.firstOrNull() ?: "Pentavalent 1"
                                    }
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clip(RoundedCornerShape(6.dp))
                                            .background(if (isSelected) Color(0xFFE3F2FD) else Color.Transparent)
                                            .clickable { onSelectChild() }
                                            .padding(vertical = 4.dp, horizontal = 6.dp),
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        RadioButton(
                                            selected = isSelected,
                                            onClick = { onSelectChild() }
                                        )
                                        Spacer(modifier = Modifier.width(4.dp))
                                        Text("${c.getDisplayName()} (${cid}) • ${c.village ?: "Village"}", fontSize = 12.sp, fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal)
                                    }
                                }
                            }
                        } else {
                            Text("No registered children match search filter.", fontSize = 11.5.sp, color = TextSecondary, modifier = Modifier.padding(vertical = 4.dp))
                        }
                    }
                }

                Spacer(modifier = Modifier.height(12.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = childName,
                        onValueChange = { childName = it },
                        label = { Text("Child Name *", fontSize = 11.sp) },
                        placeholder = { Text("e.g. Aarav Kumar") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = childPatientId,
                        onValueChange = { childPatientId = it },
                        label = { Text("Child / Patient ID", fontSize = 11.sp) },
                        placeholder = { Text("e.g. CHD-1008") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    OutlinedTextField(
                        value = motherName,
                        onValueChange = { motherName = it },
                        label = { Text("Mother / Parent Name", fontSize = 11.sp) },
                        placeholder = { Text("e.g. Sunita Devi") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = dob,
                        onValueChange = { dob = it },
                        label = { Text("Date of Birth (DOB)", fontSize = 11.sp) },
                        placeholder = { Text("yyyy-MM-dd") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = childAge,
                        onValueChange = { childAge = it },
                        label = { Text("Child Age", fontSize = 11.sp) },
                        placeholder = { Text("e.g. 6 Weeks") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = village,
                        onValueChange = { village = it },
                        label = { Text("Village / Sub-Center *", fontSize = 11.sp) },
                        placeholder = { Text("e.g. Sakibanda") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                    AshaFormDropdown(
                        label = "Gender",
                        selectedValue = gender,
                        options = GENDER_LIST,
                        onOptionSelected = { gender = it },
                        modifier = Modifier.weight(1f)
                    )
                }

                Spacer(modifier = Modifier.height(12.dp))

                // Highlighted Green Box for Stage & Filtered Vaccine Dropdowns
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(10.dp),
                    color = LightGreenVaxBg,
                    border = BorderStroke(1.dp, Color(0xFFC8E6C9))
                ) {
                    Column(modifier = Modifier.padding(10.dp)) {
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            AshaFormDropdown(
                                label = "Vaccination Stage (Suggested)",
                                selectedValue = vaxStage,
                                options = UIP_STAGES_LIST,
                                onOptionSelected = { newStage ->
                                    vaxStage = newStage
                                    val stageVac = UIP_STAGE_VACCINES[newStage] ?: listOf("Pentavalent 1")
                                    if (!stageVac.contains(vaccineName)) {
                                        vaccineName = stageVac.firstOrNull() ?: "Pentavalent 1"
                                    }
                                },
                                modifier = Modifier.weight(1f)
                            )
                            AshaFormDropdown(
                                label = "Select Vaccine (Stage Filtered)",
                                selectedValue = vaccineName,
                                options = availableVaccines,
                                onOptionSelected = { vaccineName = it },
                                modifier = Modifier.weight(1f)
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(12.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = dueDate,
                        onValueChange = { dueDate = it },
                        label = { Text("Scheduled / Due Date *", fontSize = 11.sp) },
                        placeholder = { Text("yyyy-MM-dd") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = adminDate,
                        onValueChange = {
                            adminDate = it
                            if (it.isNotBlank()) status = "Completed"
                        },
                        label = { Text("Administered Date (If Completed)", fontSize = 11.sp) },
                        placeholder = { Text("yyyy-MM-dd") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    AshaFormDropdown(
                        label = "Status",
                        selectedValue = status,
                        options = VAX_STATUS_LIST,
                        onOptionSelected = { status = it },
                        modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = phcCenter,
                        onValueChange = { phcCenter = it },
                        label = { Text("Health Center / PHC", fontSize = 11.sp) },
                        placeholder = { Text("Sakibanda Primary Health Center") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = batchNo,
                        onValueChange = { batchNo = it },
                        label = { Text("Vaccine Batch Number", fontSize = 11.sp) },
                        placeholder = { Text("VAC-2026-88B") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = adminBy,
                        onValueChange = { adminBy = it },
                        label = { Text("Administered By (ASHA / ANM)", fontSize = 11.sp) },
                        placeholder = { Text("ASHA Worker Radhika") },
                        modifier = Modifier.weight(1f),
                        singleLine = true
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                OutlinedTextField(
                    value = remarks,
                    onValueChange = { remarks = it },
                    label = { Text("Remarks / Clinical Notes", fontSize = 11.sp) },
                    placeholder = { Text("e.g. Mild fever post vaccination, PCM advised") },
                    modifier = Modifier.fillMaxWidth()
                )

                errorMessage?.let { err ->
                    Spacer(modifier = Modifier.height(10.dp))
                    Text(err, color = AlertRed, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    if (childName.isBlank()) {
                        errorMessage = "Child Name is required."
                        return@Button
                    }

                    isSubmitting = true
                    val rec = VaccinationRecord(
                        vaccinationId = recordToEdit?.getDisplayId() ?: recordToEdit?.id,
                        vaccination_id = recordToEdit?.getDisplayId() ?: recordToEdit?.id,
                        childId = if (childPatientId.isNotBlank()) childPatientId else "CHD-1008",
                        child_id = if (childPatientId.isNotBlank()) childPatientId else "CHD-1008",
                        patientId = if (childPatientId.isNotBlank()) childPatientId else "CHD-1008",
                        childName = childName,
                        child_name = childName,
                        patientName = motherName,
                        motherName = motherName,
                        mother_name = motherName,
                        parentName = motherName,
                        dob = dob,
                        date_of_birth = dob,
                        age = childAge,
                        child_age = childAge,
                        village = village,
                        gender = gender,
                        vaccineStage = vaxStage,
                        vaccination_stage = vaxStage,
                        doseNumber = vaxStage,
                        vaccineName = vaccineName,
                        vaccine_name = vaccineName,
                        vaccine = vaccineName,
                        dueDate = dueDate,
                        scheduledDate = dueDate,
                        scheduled_due_date = dueDate,
                        nextDueDate = dueDate,
                        administeredDate = adminDate.ifBlank { null },
                        administered_date = adminDate.ifBlank { null },
                        vaccinationDate = adminDate.ifBlank { null },
                        status = if (adminDate.isNotBlank()) "Completed" else status,
                        healthCenter = phcCenter,
                        health_center_phc = phcCenter,
                        batchNumber = batchNo,
                        vaccine_batch_number = batchNo,
                        administeredBy = adminBy,
                        administered_by = adminBy,
                        remarks = remarks,
                        clinical_notes = remarks,
                        notes = remarks
                    )

                    if (isEditMode) {
                        val targetId = recordToEdit.vaccinationId ?: recordToEdit.vaccination_id ?: recordToEdit.id ?: ""
                        viewModel.updateVaccinationRecord(
                            vaccinationId = targetId,
                            patientName = childName,
                            updatedData = mapOf(
                                "childId" to childPatientId,
                                "child_id" to childPatientId,
                                "childName" to childName,
                                "child_name" to childName,
                                "patientName" to motherName,
                                "motherName" to motherName,
                                "mother_name" to motherName,
                                "parentName" to motherName,
                                "dob" to dob,
                                "date_of_birth" to dob,
                                "age" to childAge,
                                "child_age" to childAge,
                                "village" to village,
                                "gender" to gender,
                                "vaccineStage" to vaxStage,
                                "vaccination_stage" to vaxStage,
                                "doseNumber" to vaxStage,
                                "vaccineName" to vaccineName,
                                "vaccine_name" to vaccineName,
                                "vaccine" to vaccineName,
                                "dueDate" to dueDate,
                                "scheduledDate" to dueDate,
                                "scheduled_due_date" to dueDate,
                                "nextDueDate" to dueDate,
                                "administeredDate" to adminDate,
                                "administered_date" to adminDate,
                                "vaccinationDate" to adminDate,
                                "healthCenter" to phcCenter,
                                "health_center_phc" to phcCenter,
                                "batchNumber" to batchNo,
                                "vaccine_batch_number" to batchNo,
                                "administeredBy" to adminBy,
                                "administered_by" to adminBy,
                                "remarks" to remarks,
                                "clinical_notes" to remarks,
                                "notes" to remarks,
                                "status" to if (adminDate.isNotBlank()) "Completed" else status
                            ),
                            onSuccess = {
                                isSubmitting = false
                                onSuccess("Vaccination record updated successfully!")
                            },
                            onError = { err ->
                                isSubmitting = false
                                errorMessage = err
                            }
                        )
                    } else {
                        viewModel.addVaccination(
                            record = rec,
                            onSuccess = {
                                isSubmitting = false
                                onSuccess("Vaccination record saved successfully.")
                            },
                            onError = { err ->
                                isSubmitting = false
                                errorMessage = err
                            }
                        )
                    }
                },
                colors = ButtonDefaults.buttonColors(containerColor = RoyalBlue),
                enabled = !isSubmitting
            ) {
                if (isSubmitting) {
                    CircularProgressIndicator(modifier = Modifier.size(18.dp), color = Color.White)
                } else {
                    Icon(Icons.Default.Save, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(if (isEditMode) "Update Immunization Record" else "Save Immunization Record", fontWeight = FontWeight.Bold)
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
fun VaccinationDetailsModal(
    record: VaccinationRecord,
    onDismiss: () -> Unit,
    onEdit: () -> Unit
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Surface(
                    modifier = Modifier.size(36.dp),
                    shape = CircleShape,
                    color = RoyalBlue
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(Icons.Default.Security, contentDescription = null, tint = Color.White, modifier = Modifier.size(18.dp))
                    }
                }
                Spacer(modifier = Modifier.width(10.dp))
                Column {
                    Text(record.getDisplayName(), fontWeight = FontWeight.ExtraBold, fontSize = 18.sp, color = Color(0xFF0D47A1))
                    Text("Vaccination ID: ${record.getDisplayId()}", fontSize = 12.sp, color = DeepPurple, fontWeight = FontWeight.Bold)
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

                DetailItemRow("Child / Patient ID", record.getDisplayChildId())
                DetailItemRow("Child Name", record.getDisplayName())
                DetailItemRow("Mother / Parent Name", record.getDisplayMotherName())
                DetailItemRow("Village / Sub-Center", record.getDisplayVillage())
                DetailItemRow("Gender", record.getDisplayGender())
                DetailItemRow("Date of Birth (DOB)", record.getDisplayDob().ifEmpty { "N/A" })
                DetailItemRow("Child Age", record.getDisplayAge().ifEmpty { "N/A" })
                DetailItemRow("Vaccine Stage", record.getDisplayStage())
                DetailItemRow("Vaccine Name", record.getDisplayVaccine())
                DetailItemRow("Scheduled / Due Date", record.getDisplayDueDate().ifEmpty { "N/A" })
                DetailItemRow("Administered Date", record.getDisplayAdministeredDate().ifEmpty { "Pending" })
                DetailItemRow("Status", record.getDisplayStatus())
                DetailItemRow("Health Center / PHC", record.getDisplayHealthCenter())
                DetailItemRow("Vaccine Batch Number", record.getDisplayBatchNumber())
                DetailItemRow("Administered By", record.getDisplayAdministeredBy())

                val rem = record.getDisplayRemarks()
                if (rem.isNotBlank()) {
                    DetailItemRow("Remarks / Clinical Notes", rem)
                }

                Spacer(modifier = Modifier.height(10.dp))
            }
        },
        confirmButton = {
            Button(
                onClick = onEdit,
                colors = ButtonDefaults.buttonColors(containerColor = RoyalBlue)
            ) {
                Icon(Icons.Default.Edit, contentDescription = null, modifier = Modifier.size(16.dp))
                Spacer(modifier = Modifier.width(4.dp))
                Text("Edit Record")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Close")
            }
        }
    )
}

// =====================================
// CANONICAL UIP SCHEDULE & TIMELINE MODAL
// =====================================

data class UipVaccineItem(
    val name: String,
    val description: String,
    val stage: String
)

data class UipMilestone(
    val milestone: String,
    val ageLabel: String,
    val vaccines: List<UipVaccineItem>
)

val CANONICAL_UIP_SCHEDULE = listOf(
    UipMilestone(
        milestone = "At Birth",
        ageLabel = "Birth",
        vaccines = listOf(
            UipVaccineItem("BCG", "Tuberculosis Prevention", "At Birth"),
            UipVaccineItem("OPV 0", "Oral Polio Vaccine Birth Dose", "At Birth"),
            UipVaccineItem("Hepatitis B", "HepB Birth Dose within 24 hrs", "At Birth")
        )
    ),
    UipMilestone(
        milestone = "6 Weeks",
        ageLabel = "1.5 Months",
        vaccines = listOf(
            UipVaccineItem("OPV 1", "Oral Polio Dose 1", "6 Weeks"),
            UipVaccineItem("Pentavalent 1", "DPT + HepB + Hib", "6 Weeks"),
            UipVaccineItem("IPV 1", "Inactivated Polio Vaccine 1", "6 Weeks"),
            UipVaccineItem("Rotavirus 1", "Rotavirus Diarrhea Dose 1", "6 Weeks")
        )
    ),
    UipMilestone(
        milestone = "10 Weeks",
        ageLabel = "2.5 Months",
        vaccines = listOf(
            UipVaccineItem("OPV 2", "Oral Polio Dose 2", "10 Weeks"),
            UipVaccineItem("Pentavalent 2", "DPT + HepB + Hib", "10 Weeks"),
            UipVaccineItem("Rotavirus 2", "Rotavirus Diarrhea Dose 2", "10 Weeks")
        )
    ),
    UipMilestone(
        milestone = "14 Weeks",
        ageLabel = "3.5 Months",
        vaccines = listOf(
            UipVaccineItem("OPV 3", "Oral Polio Dose 3", "14 Weeks"),
            UipVaccineItem("Pentavalent 3", "DPT + HepB + Hib", "14 Weeks"),
            UipVaccineItem("IPV 2", "Inactivated Polio Vaccine 2", "14 Weeks"),
            UipVaccineItem("Rotavirus 3", "Rotavirus Diarrhea Dose 3", "14 Weeks")
        )
    ),
    UipMilestone(
        milestone = "9 Months",
        ageLabel = "9 Months Completed",
        vaccines = listOf(
            UipVaccineItem("MR 1", "Measles & Rubella 1st Dose", "9 Months"),
            UipVaccineItem("JE 1", "Japanese Encephalitis 1", "9 Months"),
            UipVaccineItem("Vitamin A", "1st Dose (1 Lakh IU)", "9 Months")
        )
    ),
    UipMilestone(
        milestone = "16-24 Months",
        ageLabel = "1.5 to 2 Years",
        vaccines = listOf(
            UipVaccineItem("MR 2", "Measles & Rubella 2nd Dose", "16-24 Months"),
            UipVaccineItem("JE 2", "Japanese Encephalitis 2", "16-24 Months"),
            UipVaccineItem("DPT Booster 1", "DPT 1st Booster", "16-24 Months"),
            UipVaccineItem("OPV Booster", "Polio Booster", "16-24 Months")
        )
    ),
    UipMilestone(
        milestone = "5-6 Years",
        ageLabel = "School Entry Age",
        vaccines = listOf(
            UipVaccineItem("DPT Booster 2", "DPT 2nd Booster", "5-6 Years")
        )
    )
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun VaccinationTimelineModal(
    record: VaccinationRecord,
    allVaccinations: List<VaccinationRecord>,
    onDismiss: () -> Unit
) {
    val childName = record.getDisplayName()
    val childId = record.getDisplayChildId()
    val motherName = record.getDisplayMotherName()
    val village = record.getDisplayVillage()
    val age = record.getDisplayAge().ifEmpty { "N/A" }

    // Filter all records for this child
    val childVaccines = remember(record, allVaccinations) {
        val cid = childId.lowercase()
        val cname = childName.lowercase()
        allVaccinations.filter { v ->
            val vcid = v.getDisplayChildId().lowercase()
            val vcname = v.getDisplayName().lowercase()
            (cid.isNotBlank() && vcid == cid) || (cname.isNotBlank() && vcname == cname)
        }
    }

    // Set of completed vaccine names
    val completedVaccines = remember(childVaccines) {
        childVaccines
            .filter { v ->
                val s = v.getDisplayStatus().lowercase()
                s == "completed" || s == "given" || s == "administered" || v.administeredDate != null || v.vaccinationDate != null
            }
            .map { it.getDisplayVaccine().lowercase() }
            .toSet()
    }

    var totalRequired = 0
    var completedCount = 0

    CANONICAL_UIP_SCHEDULE.forEach { m ->
        m.vaccines.forEach { v ->
            totalRequired++
            val vacLower = v.name.lowercase()
            if (completedVaccines.any { it.contains(vacLower) || vacLower.contains(it) }) {
                completedCount++
            }
        }
    }

    val completionPercentage = if (totalRequired > 0) Math.round((completedCount.toFloat() / totalRequired.toFloat()) * 100).toInt() else 0

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                color = Color.White,
                shape = RoundedCornerShape(topStart = 14.dp, topEnd = 14.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Surface(
                            modifier = Modifier.size(36.dp),
                            shape = CircleShape,
                            color = Color(0xFFE3F2FD)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(Icons.Default.Security, contentDescription = null, tint = RoyalBlue, modifier = Modifier.size(20.dp))
                            }
                        }
                        Spacer(modifier = Modifier.width(10.dp))
                        Column {
                            Text("Universal Immunization Programme (UIP)", fontSize = 15.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                            Text("Child Vaccination Schedule Timeline", fontSize = 11.sp, color = TextSecondary)
                        }
                    }

                    IconButton(onClick = onDismiss, modifier = Modifier.size(24.dp)) {
                        Icon(Icons.Default.Close, contentDescription = "Close", tint = Color.Gray)
                    }
                }
            }
        },
        text = {
            Column(
                modifier = Modifier
                    .verticalScroll(rememberScrollState())
                    .padding(vertical = 4.dp)
            ) {
                // Child Header Details
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                    color = Color(0xFFF4F8FC),
                    border = BorderStroke(1.dp, Color(0xFFE0E0E0))
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(childName, fontSize = 17.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
                                Spacer(modifier = Modifier.height(4.dp))
                                Text("Parent: $motherName • Village: $village • Age: $age", fontSize = 11.sp, color = Color(0xFF546E7A), fontWeight = FontWeight.SemiBold)
                                Text("Child ID: $childId", fontSize = 11.sp, color = DeepPurple, fontWeight = FontWeight.Bold)
                            }

                            Spacer(modifier = Modifier.width(10.dp))

                            Surface(
                                shape = RoundedCornerShape(10.dp),
                                color = Color.White,
                                border = BorderStroke(1.dp, Color(0xFFCFD8DC))
                            ) {
                                Column(
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                                    horizontalAlignment = Alignment.CenterHorizontally
                                ) {
                                    Text("$completionPercentage%", fontSize = 18.sp, fontWeight = FontWeight.ExtraBold, color = EmeraldGreen)
                                    Text("UIP Completed", fontSize = 9.5.sp, fontWeight = FontWeight.Bold, color = TextSecondary)
                                }
                            }
                        }

                        Spacer(modifier = Modifier.height(10.dp))

                        LinearProgressIndicator(
                            progress = { completionPercentage / 100f },
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(8.dp)
                                .clip(RoundedCornerShape(4.dp)),
                            color = EmeraldGreen,
                            trackColor = Color(0xFFECEFF1),
                        )
                    }
                }

                Spacer(modifier = Modifier.height(12.dp))

                // Schedule Milestones
                CANONICAL_UIP_SCHEDULE.forEach { milestone ->
                    Surface(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 5.dp),
                        shape = RoundedCornerShape(10.dp),
                        color = Color.White,
                        border = BorderStroke(1.dp, Color(0xFFECEFF1))
                    ) {
                        Column(modifier = Modifier.padding(12.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(milestone.milestone, fontSize = 13.5.sp, fontWeight = FontWeight.ExtraBold, color = RoyalBlue)
                                Surface(shape = RoundedCornerShape(6.dp), color = Color(0xFFE3F2FD)) {
                                    Text(milestone.ageLabel, fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF1565C0), modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp))
                                }
                            }

                            Spacer(modifier = Modifier.height(6.dp))
                            HorizontalDivider(color = Color(0xFFECEFF1))
                            Spacer(modifier = Modifier.height(6.dp))

                            milestone.vaccines.forEach { vac ->
                                val vacNameLower = vac.name.lowercase()
                                val matchingRec = childVaccines.find {
                                    val v = it.getDisplayVaccine().lowercase()
                                    v.contains(vacNameLower) || vacNameLower.contains(v)
                                }

                                val status = matchingRec?.getDisplayStatus() ?: "Pending"
                                val isDone = status.lowercase() in listOf("completed", "given", "administered") || matchingRec?.administeredDate != null
                                val isDueToday = status.lowercase() == "due today"
                                val isOverdue = status.lowercase() == "overdue"

                                val badgeColor = when {
                                    isDone -> EmeraldGreen
                                    isDueToday -> WarmOrange
                                    isOverdue -> AlertRed
                                    else -> TextSecondary
                                }

                                val statusText = when {
                                    isDone -> "✓ Completed"
                                    isDueToday -> "Due Today"
                                    isOverdue -> "Overdue/Missed"
                                    else -> "Pending"
                                }

                                Surface(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(vertical = 3.dp),
                                    shape = RoundedCornerShape(8.dp),
                                    color = if (isDone) Color(0xFFF1F8E9) else Color(0xFFFAFAFA),
                                    border = BorderStroke(1.dp, if (isDone) Color(0xFFC8E6C9) else Color(0xFFECEFF1))
                                ) {
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .padding(horizontal = 10.dp, vertical = 6.dp),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Column(modifier = Modifier.weight(1f)) {
                                            Text(vac.name, fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF37474F))
                                            Text(vac.description, fontSize = 10.5.sp, color = TextSecondary)
                                            matchingRec?.administeredDate?.let { dateStr ->
                                                if (dateStr.isNotBlank()) {
                                                    Text("Administered: $dateStr", fontSize = 9.5.sp, color = EmeraldGreen, fontWeight = FontWeight.SemiBold)
                                                }
                                            }
                                        }

                                        Surface(
                                            shape = RoundedCornerShape(6.dp),
                                            color = badgeColor.copy(alpha = 0.12f)
                                        ) {
                                            Text(
                                                text = statusText,
                                                fontSize = 9.5.sp,
                                                fontWeight = FontWeight.ExtraBold,
                                                color = badgeColor,
                                                modifier = Modifier.padding(horizontal = 7.dp, vertical = 3.dp)
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                Spacer(modifier = Modifier.height(10.dp))
            }
        },
        confirmButton = {
            Button(onClick = onDismiss, colors = ButtonDefaults.buttonColors(containerColor = RoyalBlue)) {
                Text("Close Timeline View")
            }
        }
    )
}

// =====================================
// ANDROID VACCINATION ANALYTICS CHARTS (PARITY WITH WEB)
// =====================================

@Composable
fun AndroidVaccinationCharts(
    vaccinations: List<VaccinationRecord>,
    assignedVillages: List<String>,
    analytics: com.example.ashaehrcompanion.data.model.ImmunizationAnalyticsResponse? = null
) {
    // 1. Status breakdown counts
    val statusCounts = remember(vaccinations, analytics) {
        if (analytics != null && (analytics.status_breakdown.completed > 0 || analytics.status_breakdown.due_today > 0 || analytics.status_breakdown.upcoming > 0 || analytics.status_breakdown.overdue > 0)) {
            mapOf(
                "Completed" to analytics.status_breakdown.completed,
                "Due Today" to analytics.status_breakdown.due_today,
                "Upcoming" to analytics.status_breakdown.upcoming,
                "Overdue" to analytics.status_breakdown.overdue
            )
        } else {
            val map = mutableMapOf("Completed" to 0, "Due Today" to 0, "Upcoming" to 0, "Overdue" to 0)
            vaccinations.forEach { item ->
                val st = item.getDisplayStatus()
                when {
                    st.contains("Completed", ignoreCase = true) || st.contains("Given", ignoreCase = true) -> map["Completed"] = (map["Completed"] ?: 0) + 1
                    st.contains("Due Today", ignoreCase = true) -> map["Due Today"] = (map["Due Today"] ?: 0) + 1
                    st.contains("Overdue", ignoreCase = true) || st.contains("Missed", ignoreCase = true) -> map["Overdue"] = (map["Overdue"] ?: 0) + 1
                    else -> map["Upcoming"] = (map["Upcoming"] ?: 0) + 1
                }
            }
            map
        }
    }

    // 2. Monthly Trend (last 6 months)
    val monthlyTrend = remember(vaccinations, analytics) {
        if (analytics != null && analytics.monthly_trend.isNotEmpty()) {
            analytics.monthly_trend.map { it.month to it.count }
        } else {
            val months = listOf("Mar", "Apr", "May", "Jun", "Jul", "Aug")
            val monthCounts = mutableMapOf("Mar" to 0, "Apr" to 0, "May" to 0, "Jun" to 0, "Jul" to 0, "Aug" to 0)
            val sdf = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())
            vaccinations.forEach { item ->
                val dStr = item.administeredDate ?: item.vaccinationDate ?: item.dueDate ?: item.scheduledDate ?: ""
                if (dStr.isNotBlank()) {
                    try {
                        val date = sdf.parse(dStr.split("T")[0])
                        if (date != null) {
                            val cal = Calendar.getInstance()
                            cal.time = date
                            val mName = SimpleDateFormat("MMM", Locale.getDefault()).format(cal.time)
                            if (monthCounts.containsKey(mName)) {
                                monthCounts[mName] = (monthCounts[mName] ?: 0) + 1
                            }
                        }
                    } catch (e: Exception) {}
                }
            }
            months.map { it to (monthCounts[it] ?: 0) }
        }
    }

    // 3. Vaccine Type Distribution
    val vaccineTypes = remember(vaccinations, analytics) {
        if (analytics != null && analytics.vaccine_distribution.isNotEmpty()) {
            analytics.vaccine_distribution
        } else {
            val map = mutableMapOf("BCG" to 0, "OPV" to 0, "Pentavalent" to 0, "Rotavirus" to 0, "MR" to 0, "DPT" to 0, "Hep B" to 0, "IPV" to 0)
            vaccinations.forEach { item ->
                val name = (item.getDisplayVaccine()).uppercase()
                when {
                    name.contains("BCG") -> map["BCG"] = (map["BCG"] ?: 0) + 1
                    name.contains("OPV") -> map["OPV"] = (map["OPV"] ?: 0) + 1
                    name.contains("PENTA") -> map["Pentavalent"] = (map["Pentavalent"] ?: 0) + 1
                    name.contains("ROTA") -> map["Rotavirus"] = (map["Rotavirus"] ?: 0) + 1
                    name.contains("MR") -> map["MR"] = (map["MR"] ?: 0) + 1
                    name.contains("DPT") -> map["DPT"] = (map["DPT"] ?: 0) + 1
                    name.contains("HEP") -> map["Hep B"] = (map["Hep B"] ?: 0) + 1
                    name.contains("IPV") -> map["IPV"] = (map["IPV"] ?: 0) + 1
                }
            }
            map
        }
    }

    // 4. Village Coverage
    val villageCoverage = remember(vaccinations, assignedVillages, analytics) {
        if (analytics != null && analytics.village_coverage.isNotEmpty()) {
            analytics.village_coverage
        } else {
            val map = mutableMapOf<String, Int>()
            assignedVillages.forEach { if (it.isNotBlank()) map[it] = 0 }
            if (map.isEmpty()) map["Sakibanda"] = 0
            vaccinations.forEach { item ->
                val v = item.getDisplayVillage()
                if (v.isNotBlank()) {
                    map[v] = (map[v] ?: 0) + 1
                }
            }
            map
        }
    }

    Column(verticalArrangement = Arrangement.spacedBy(14.dp), modifier = Modifier.padding(bottom = 16.dp)) {
        // Card 1: Vaccination Status Breakdown (DONUT / PIE CHART - CANVAS PARITY WITH WEB)
        ChartCard(
            title = "Vaccination Status Breakdown",
            subtitle = "Completed vs Due Today vs Upcoming vs Overdue (Donut Chart)"
        ) {
            val completed = statusCounts["Completed"] ?: 0
            val due = statusCounts["Due Today"] ?: 0
            val upcoming = statusCounts["Upcoming"] ?: 0
            val overdue = statusCounts["Overdue"] ?: 0

            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                CanvasDonutChart(
                    completed = completed,
                    due = due,
                    upcoming = upcoming,
                    overdue = overdue
                )

                Spacer(modifier = Modifier.height(14.dp))

                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    ChartLegendRow(color = EmeraldGreen, label = "Completed Doses", count = completed)
                    ChartLegendRow(color = WarmOrange, label = "Due Today", count = due)
                    ChartLegendRow(color = RoyalBlue, label = "Upcoming Doses", count = upcoming)
                    ChartLegendRow(color = AlertRed, label = "Overdue / Missed", count = overdue)
                }
            }
        }

        // Card 2: Monthly Vaccination Trend (LINE CHART - CANVAS PARITY WITH WEB)
        ChartCard(
            title = "Monthly Vaccination Trend",
            subtitle = "Cumulative Doses Administered Across Sessions (Line Chart)"
        ) {
            CanvasLineChart(data = monthlyTrend)
        }

        // Card 3: Vaccine Type Distribution (BAR CHART)
        ChartCard(
            title = "Vaccine Type Distribution",
            subtitle = "UIP Vaccine Dose Coverage (BCG, OPV, Penta, MR, DPT)"
        ) {
            val maxVal = (vaccineTypes.values.maxOrNull() ?: 1).coerceAtLeast(1)
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                vaccineTypes.forEach { (vax, count) ->
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = vax,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF37474F),
                            modifier = Modifier.width(85.dp)
                        )
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .height(12.dp)
                                .clip(RoundedCornerShape(6.dp))
                                .background(Color(0xFFECEFF1))
                        ) {
                            if (count > 0) {
                                Box(
                                    modifier = Modifier
                                        .fillMaxHeight()
                                        .fillMaxWidth(count.toFloat() / maxVal)
                                        .clip(RoundedCornerShape(6.dp))
                                        .background(
                                            when (vax) {
                                                "BCG" -> EmeraldGreen
                                                "OPV" -> RoyalBlue
                                                "Pentavalent" -> DeepPurple
                                                "Rotavirus" -> WarmOrange
                                                "MR" -> Color(0xFFE91E63)
                                                "DPT" -> Color(0xFF009688)
                                                "Hep B" -> Color(0xFF795548)
                                                else -> Color(0xFF3F51B5)
                                            }
                                        )
                                )
                            }
                        }
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("$count", fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = TextPrimary)
                    }
                }
            }
        }

        // Card 4: Village-wise Immunization Coverage (BAR CHART)
        ChartCard(
            title = "Village-wise Immunization Coverage",
            subtitle = "Child Cohort Registered Across Sub-Center Villages"
        ) {
            val maxVal = (villageCoverage.values.maxOrNull() ?: 1).coerceAtLeast(1)
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                villageCoverage.forEach { (villageName, count) ->
                    Column {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(villageName, fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0D47A1))
                            Text("$count records", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = TextSecondary)
                        }
                        Spacer(modifier = Modifier.height(4.dp))
                        LinearProgressIndicator(
                            progress = { if (maxVal > 0) count.toFloat() / maxVal else 0f },
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(10.dp)
                                .clip(RoundedCornerShape(5.dp)),
                            color = RoyalBlue,
                            trackColor = Color(0xFFE3F2FD)
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun CanvasDonutChart(
    completed: Int,
    due: Int,
    upcoming: Int,
    overdue: Int,
    modifier: Modifier = Modifier
) {
    val total = (completed + due + upcoming + overdue).coerceAtLeast(1)
    val hasData = (completed + due + upcoming + overdue) > 0

    val slices = listOf(
        completed to EmeraldGreen,
        due to WarmOrange,
        upcoming to RoyalBlue,
        overdue to AlertRed
    )

    Box(
        modifier = modifier.fillMaxWidth(),
        contentAlignment = Alignment.Center
    ) {
        androidx.compose.foundation.Canvas(
            modifier = Modifier
                .size(170.dp)
                .padding(12.dp)
        ) {
            val strokeWidth = 30.dp.toPx()
            val canvasSize = size.minDimension
            val radius = (canvasSize - strokeWidth) / 2
            val topLeftOffset = androidx.compose.ui.geometry.Offset(
                (size.width - canvasSize) / 2 + strokeWidth / 2,
                (size.height - canvasSize) / 2 + strokeWidth / 2
            )
            val arcSize = androidx.compose.ui.geometry.Size(radius * 2, radius * 2)

            if (!hasData) {
                drawArc(
                    color = Color(0xFFECEFF1),
                    startAngle = 0f,
                    sweepAngle = 360f,
                    useCenter = false,
                    topLeft = topLeftOffset,
                    size = arcSize,
                    style = androidx.compose.ui.graphics.drawscope.Stroke(width = strokeWidth)
                )
            } else {
                var startAngle = -90f
                slices.forEach { (count, color) ->
                    if (count > 0) {
                        val sweepAngle = (count.toFloat() / total) * 360f
                        drawArc(
                            color = color,
                            startAngle = startAngle,
                            sweepAngle = sweepAngle,
                            useCenter = false,
                            topLeft = topLeftOffset,
                            size = arcSize,
                            style = androidx.compose.ui.graphics.drawscope.Stroke(width = strokeWidth)
                        )
                        startAngle += sweepAngle
                    }
                }
            }
        }

        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(
                text = if (hasData) "${completed + due + upcoming + overdue}" else "0",
                fontSize = 22.sp,
                fontWeight = FontWeight.ExtraBold,
                color = Color(0xFF0D47A1)
            )
            Text(
                text = "Total Doses",
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                color = TextSecondary
            )
        }
    }
}

@Composable
fun CanvasLineChart(
    data: List<Pair<String, Int>>,
    modifier: Modifier = Modifier
) {
    if (data.isEmpty()) return

    val maxVal = (data.maxOfOrNull { it.second } ?: 1).coerceAtLeast(1)

    Column(modifier = modifier.fillMaxWidth()) {
        androidx.compose.foundation.Canvas(
            modifier = Modifier
                .fillMaxWidth()
                .height(130.dp)
                .padding(horizontal = 16.dp, vertical = 8.dp)
        ) {
            val width = size.width
            val height = size.height - 20.dp.toPx()
            val stepX = if (data.size > 1) width / (data.size - 1) else width

            // Draw horizontal grid lines
            val gridLines = 4
            for (i in 0..gridLines) {
                val y = height * (i.toFloat() / gridLines)
                drawLine(
                    color = Color(0xFFECEFF1),
                    start = androidx.compose.ui.geometry.Offset(0f, y),
                    end = androidx.compose.ui.geometry.Offset(width, y),
                    strokeWidth = 1.dp.toPx()
                )
            }

            val points = data.mapIndexed { idx, pair ->
                val x = idx * stepX
                val y = height - (pair.second.toFloat() / maxVal * (height - 15.dp.toPx()))
                androidx.compose.ui.geometry.Offset(x, y)
            }

            // Draw filled area gradient under trend line
            if (points.size > 1) {
                val fillPath = androidx.compose.ui.graphics.Path().apply {
                    moveTo(points.first().x, height)
                    points.forEach { lineTo(it.x, it.y) }
                    lineTo(points.last().x, height)
                    close()
                }
                drawPath(
                    path = fillPath,
                    color = RoyalBlue.copy(alpha = 0.12f)
                )

                // Draw trend line
                val strokePath = androidx.compose.ui.graphics.Path().apply {
                    moveTo(points.first().x, points.first().y)
                    for (i in 1 until points.size) {
                        lineTo(points[i].x, points[i].y)
                    }
                }
                drawPath(
                    path = strokePath,
                    color = RoyalBlue,
                    style = androidx.compose.ui.graphics.drawscope.Stroke(
                        width = 3.dp.toPx(),
                        cap = androidx.compose.ui.graphics.StrokeCap.Round
                    )
                )
            }

            // Draw circles
            points.forEach { point ->
                drawCircle(
                    color = RoyalBlue,
                    radius = 5.dp.toPx(),
                    center = point
                )
                drawCircle(
                    color = Color.White,
                    radius = 2.5.dp.toPx(),
                    center = point
                )
            }
        }

        // Month X-Axis Labels
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            data.forEach { (month, count) ->
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text("$count", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = RoyalBlue)
                    Text(month, fontSize = 10.sp, color = TextSecondary, fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}

@Composable
fun ChartCard(
    title: String,
    subtitle: String,
    content: @Composable () -> Unit
) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
        border = BorderStroke(1.dp, Color(0xFFECEFF1))
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Text(title, fontSize = 14.5.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0D47A1))
            Text(subtitle, fontSize = 10.5.sp, color = TextSecondary)
            Spacer(modifier = Modifier.height(12.dp))
            content()
        }
    }
}

@Composable
fun ChartLegendRow(color: Color, label: String, count: Int) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(
                modifier = Modifier
                    .size(10.dp)
                    .clip(CircleShape)
                    .background(color)
            )
            Spacer(modifier = Modifier.width(8.dp))
            Text(label, fontSize = 12.sp, color = TextPrimary, fontWeight = FontWeight.Medium)
        }
        Text("$count", fontSize = 12.sp, fontWeight = FontWeight.ExtraBold, color = TextPrimary)
    }
}
