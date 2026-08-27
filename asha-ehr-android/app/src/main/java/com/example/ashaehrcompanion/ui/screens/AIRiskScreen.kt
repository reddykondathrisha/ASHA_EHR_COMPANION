package com.example.ashaehrcompanion.ui.screens

import android.content.Context
import android.content.Intent
import androidx.compose.animation.*
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.ShowChart
import androidx.compose.material.icons.automirrored.filled.TrendingUp
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ashaehrcompanion.data.model.Patient
import com.example.ashaehrcompanion.data.model.RiskPredictRequest
import com.example.ashaehrcompanion.data.model.RiskRecord
import com.example.ashaehrcompanion.ui.theme.*
import com.example.ashaehrcompanion.viewmodel.AshaViewModel
import kotlinx.coroutines.launch
import java.util.Locale

val AiHeaderBlue = Color(0xFF1976D2)
val AiDarkBlue = Color(0xFF0D47A1)
val AiOrange = Color(0xFFE65100)
val AiOrangeBg = Color(0xFFFFF3E0)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AIRiskScreen(
    viewModel: AshaViewModel,
    onBack: () -> Unit,
    onNavigate: (String) -> Unit
) {
    val context = LocalContext.current
    val patients by viewModel.patients.collectAsState()
    val riskHistory by viewModel.riskHistory.collectAsState()
    val isLoadingRisk by viewModel.isLoadingRisk.collectAsState()
    val workerId by viewModel.workerId.collectAsState()
    val isOnline by viewModel.isOnline.collectAsState()

    var searchQuery by remember { mutableStateOf("") }
    var selectedRiskFilter by remember { mutableStateOf("All Risk Levels") }
    var selectedVillageFilter by remember { mutableStateOf("All Villages") }
    var selectedPatientTypeFilter by remember { mutableStateOf("All Patient Types") }
    var selectedDiseaseFilter by remember { mutableStateOf("All Diseases") }

    var selectedRecordDetails by remember { mutableStateOf<RiskRecord?>(null) }
    var recordToDelete by remember { mutableStateOf<RiskRecord?>(null) }
    var showAssessmentModal by remember { mutableStateOf(false) }
    var showReportModal by remember { mutableStateOf(false) }
    var showFilterSheet by remember { mutableStateOf(false) }
    var viewMode by remember { mutableStateOf("Card") } // "Card" default for mobile

    val snackbarHostState = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()

    LaunchedEffect(Unit) {
        viewModel.fetchRiskPredictions(workerId)
        viewModel.fetchPatients(workerId)
    }

    // Deduplicate records using composite key matching Web getUniqueAssessments
    val uniqueRecords = remember(riskHistory) {
        riskHistory.distinctBy { r ->
            "${r.getDisplayId()}_${r.getDisplayDate()}_${r.getDisplayScore()}"
        }
    }

    // Dynamic List of Villages from live records
    val villagesList = remember(uniqueRecords) {
        val set = mutableSetOf<String>()
        uniqueRecords.forEach { r ->
            val v = r.getDisplayVillage()
            if (v.isNotBlank()) set.add(v)
        }
        listOf("All Villages") + set.sorted()
    }

    // 9 KPI Dashboard Metrics calculated live from MongoDB assessments
    val totalAnalyzed = uniqueRecords.size
    val lowRiskCount = uniqueRecords.count { it.getNormalizedLevel() == "LOW" }
    val mediumRiskCount = uniqueRecords.count { it.getNormalizedLevel() == "MEDIUM" }
    val highRiskCount = uniqueRecords.count { it.getNormalizedLevel() == "HIGH" }

    val pregnancyRiskCount = uniqueRecords.count { it.isPregnancyRisk() }
    val childMalnutritionCount = uniqueRecords.count { it.isChildMalnutritionRisk() }
    val anemiaRiskCount = uniqueRecords.count { it.isAnemiaRisk() }
    val htnRiskCount = uniqueRecords.count { it.isHypertensionRisk() }
    val diabetesRiskCount = uniqueRecords.count { it.isDiabetesRisk() }

    // Multi-field Filter Logic matching Web App
    val filteredRecords = remember(
        uniqueRecords, searchQuery, selectedRiskFilter, selectedVillageFilter,
        selectedPatientTypeFilter, selectedDiseaseFilter
    ) {
        uniqueRecords.filter { r ->
            val q = searchQuery.lowercase().trim()
            val pName = r.getDisplayPatientName().lowercase()
            val pId = r.getDisplayPatientId().lowercase()
            val v = r.getDisplayVillage().lowercase()
            val cond = r.getDisplayCondition().lowercase()

            val matchesSearch = q.isBlank() || pName.contains(q) || pId.contains(q) || v.contains(q) || cond.contains(q)

            val matchesRisk = when (selectedRiskFilter) {
                "High Risk" -> r.getNormalizedLevel() == "HIGH"
                "Medium Risk" -> r.getNormalizedLevel() == "MEDIUM"
                "Low Risk" -> r.getNormalizedLevel() == "LOW"
                else -> true
            }

            val matchesVillage = when (selectedVillageFilter) {
                "All Villages" -> true
                else -> r.getDisplayVillage().equals(selectedVillageFilter, ignoreCase = true)
            }

            val matchesType = when (selectedPatientTypeFilter) {
                "Maternal Health" -> r.getDisplayPatientType() == "Maternal Health"
                "Child Health" -> r.getDisplayPatientType() == "Child Health"
                "General Patient" -> r.getDisplayPatientType() == "General Patient"
                else -> true
            }

            val matchesDisease = when (selectedDiseaseFilter) {
                "Hypertension" -> r.isHypertensionRisk()
                "Diabetes" -> r.isDiabetesRisk()
                "Anemia" -> r.isAnemiaRisk()
                "Obesity" -> r.isObesityRisk()
                "Maternal" -> r.isPregnancyRisk()
                "Malnutrition" -> r.isChildMalnutritionRisk()
                else -> true
            }

            matchesSearch && matchesRisk && matchesVillage && matchesType && matchesDisease
        }
    }

    // Critical High Risk Cases strictly from live records
    val criticalAlerts = remember(uniqueRecords) {
        uniqueRecords.filter { it.getNormalizedLevel() == "HIGH" }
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
                            text = if (isOnline) "AI clinical models synchronized" else "Changes saved locally",
                            fontSize = 10.sp,
                            color = TextSecondary
                        )
                    }
                }
            }

            // Top Main Header Card matching Web App (AiHeader.js)
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 14.dp),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                elevation = CardDefaults.cardElevation(defaultElevation = 3.dp),
                border = BorderStroke(1.dp, Color(0xFFE3F2FD))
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
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = AiHeaderBlue),
                            border = BorderStroke(1.dp, AiHeaderBlue.copy(alpha = 0.6f))
                        ) {
                            Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Dashboard", tint = AiHeaderBlue, modifier = Modifier.size(14.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Dashboard", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = AiHeaderBlue)
                        }

                        Button(
                            onClick = { showAssessmentModal = true },
                            shape = RoundedCornerShape(10.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = AiHeaderBlue),
                            contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp)
                        ) {
                            Icon(Icons.Default.Add, contentDescription = null, tint = Color.White, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Run Risk Assessment", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color.White, maxLines = 1)
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Surface(
                            modifier = Modifier.size(48.dp),
                            shape = RoundedCornerShape(12.dp),
                            color = AiHeaderBlue
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(Icons.Default.Memory, contentDescription = null, tint = Color.White, modifier = Modifier.size(26.dp))
                            }
                        }
                        Spacer(modifier = Modifier.width(12.dp))
                        Column {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                Surface(shape = RoundedCornerShape(6.dp), color = AiHeaderBlue.copy(alpha = 0.12f)) {
                                    Text("AI DECISION-SUPPORT", fontSize = 9.5.sp, fontWeight = FontWeight.ExtraBold, color = AiHeaderBlue, modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp))
                                }
                                Surface(shape = RoundedCornerShape(6.dp), color = AiOrangeBg) {
                                    Text("⚠️ Non-Diagnostic Risk Assessment Tool", fontSize = 9.5.sp, fontWeight = FontWeight.Bold, color = AiOrange, modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp))
                                }
                            }
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = "AI Health Risk Prediction",
                                fontSize = 20.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = AiDarkBlue
                            )
                            Text(
                                text = "Multi-parameter clinical risk stratification for early detection of diabetes, hypertension, anemia, and maternal/child risks.",
                                fontSize = 11.sp,
                                color = TextSecondary,
                                maxLines = 2
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    OutlinedButton(
                        onClick = {
                            viewModel.fetchRiskPredictions(workerId)
                            viewModel.fetchPatients(workerId)
                            scope.launch {
                                snackbarHostState.showSnackbar("Refreshing AI risk prediction records...")
                            }
                        },
                        shape = RoundedCornerShape(8.dp),
                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 5.dp),
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = AiHeaderBlue),
                        border = BorderStroke(1.dp, AiHeaderBlue.copy(alpha = 0.4f))
                    ) {
                        Icon(Icons.Default.Refresh, contentDescription = null, tint = AiHeaderBlue, modifier = Modifier.size(14.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Refresh", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = AiHeaderBlue)
                    }
                }
            }

            // 9 Stat Metric Cards Row matching Web App (AiStatCards.js)
            Text("AI Stratification Indicators", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold, color = AiDarkBlue)
            Spacer(modifier = Modifier.height(8.dp))

            LazyRow(
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.padding(bottom = 14.dp)
            ) {
                item {
                    WebAiStatCard(title = "Total Patients Analyzed", count = totalAnalyzed, subtitle = "AI clinical assessments run", accentColor = AiHeaderBlue, icon = Icons.Default.People)
                }
                item {
                    WebAiStatCard(title = "Low Risk Patients", count = lowRiskCount, subtitle = "Stable physiological vitals", accentColor = Color(0xFF2E7D32), icon = Icons.Default.CheckCircle)
                }
                item {
                    WebAiStatCard(title = "Medium Risk Patients", count = mediumRiskCount, subtitle = "Requires PHC monitoring", accentColor = WarmOrange, icon = Icons.Default.Warning)
                }
                item {
                    WebAiStatCard(title = "High Risk Patients", count = highRiskCount, subtitle = "Urgent referral required", accentColor = AlertRed, icon = Icons.Default.ReportProblem)
                }
                item {
                    WebAiStatCard(title = "Pregnancy Risk Cases", count = pregnancyRiskCount, subtitle = "High-risk pregnancy cohort", accentColor = Color(0xFF8E24AA), icon = Icons.Default.Favorite)
                }
                item {
                    WebAiStatCard(title = "Child Malnutrition Risk", count = childMalnutritionCount, subtitle = "SAM/MAM growth alerts", accentColor = Color(0xFFFB8C00), icon = Icons.Default.ChildCare)
                }
                item {
                    WebAiStatCard(title = "Anemia Risk Cases", count = anemiaRiskCount, subtitle = "Hb < 11.0 g/dL cases", accentColor = Color(0xFFE53935), icon = Icons.Default.WaterDrop)
                }
                item {
                    WebAiStatCard(title = "Hypertension Risk", count = htnRiskCount, subtitle = "BP >= 140/90 mmHg", accentColor = Color(0xFF0288D1), icon = Icons.AutoMirrored.Filled.ShowChart)
                }
                item {
                    WebAiStatCard(title = "Diabetes Risk", count = diabetesRiskCount, subtitle = "Fasting sugar >= 126 mg/dL", accentColor = Color(0xFF00A676), icon = Icons.AutoMirrored.Filled.TrendingUp)
                }
            }

            // Urgent Critical Healthcare Risk Alerts Banner matching Web App (AiAlertsPanel.js)
            if (criticalAlerts.isEmpty()) {
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(bottom = 14.dp),
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(containerColor = Color(0xFFF1F8E9)),
                    border = BorderStroke(1.dp, Color(0xFFDCEDC8))
                ) {
                    Row(modifier = Modifier.padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
                        Surface(modifier = Modifier.size(32.dp), shape = CircleShape, color = Color(0xFF2E7D32).copy(alpha = 0.15f)) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(Icons.AutoMirrored.Filled.ShowChart, contentDescription = null, tint = Color(0xFF2E7D32), modifier = Modifier.size(18.dp))
                            }
                        }
                        Spacer(modifier = Modifier.width(10.dp))
                        Column {
                            Text("No Critical Healthcare Risk Alerts", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = Color(0xFF1B5E20))
                            Text("No critical healthcare risk alerts at this time.", fontSize = 11.sp, color = Color(0xFF33691E))
                        }
                    }
                }
            } else {
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(bottom = 14.dp),
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = Color(0xFFFFEBEE)),
                    border = BorderStroke(1.dp, Color(0xFFFFCDD2))
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(Icons.Default.Warning, contentDescription = null, tint = AlertRed, modifier = Modifier.size(20.dp))
                                Spacer(modifier = Modifier.width(8.dp))
                                Text(
                                    text = "Critical Healthcare Risk Alerts (${criticalAlerts.size})",
                                    fontSize = 14.sp,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = Color(0xFFC62828)
                                )
                            }
                            Surface(shape = RoundedCornerShape(6.dp), color = AlertRed) {
                                Text(
                                    text = "URGENT ATTENTION",
                                    fontSize = 9.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color.White,
                                    modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                                )
                            }
                        }

                        Spacer(modifier = Modifier.height(10.dp))

                        criticalAlerts.forEach { alertRec ->
                            Card(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(vertical = 4.dp),
                                shape = RoundedCornerShape(10.dp),
                                colors = CardDefaults.cardColors(containerColor = Color.White),
                                border = BorderStroke(1.dp, Color(0xFFFFCDD2))
                            ) {
                                Column(modifier = Modifier.padding(12.dp)) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Column {
                                            Text(alertRec.getDisplayPatientName(), fontSize = 14.sp, fontWeight = FontWeight.Bold, color = AiDarkBlue)
                                            Text("${alertRec.getDisplayPatientId()} • ${alertRec.getDisplayPatientType()} • ${alertRec.getDisplayVillage()}", fontSize = 11.sp, color = TextSecondary)
                                        }
                                        Surface(shape = RoundedCornerShape(6.dp), color = AlertRed.copy(alpha = 0.12f)) {
                                            Text("High Risk", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = AlertRed, modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp))
                                        }
                                    }

                                    Spacer(modifier = Modifier.height(6.dp))
                                    Text("Condition: ${alertRec.getDisplayCondition()}", fontSize = 11.5.sp, color = Color(0xFF37474F))
                                    Text("Risk Score: ${alertRec.getDisplayScore()}%", fontSize = 11.5.sp, fontWeight = FontWeight.Bold, color = AlertRed)
                                    Text("Recommendation: ${alertRec.getDisplayRecommendation()}", fontSize = 11.sp, color = TextSecondary)

                                    Spacer(modifier = Modifier.height(8.dp))
                                    Button(
                                        onClick = {
                                            selectedRecordDetails = alertRec
                                            showReportModal = true
                                        },
                                        colors = ButtonDefaults.buttonColors(containerColor = AlertRed),
                                        shape = RoundedCornerShape(8.dp),
                                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 4.dp),
                                        modifier = Modifier.align(Alignment.End)
                                    ) {
                                        Text("View AI Report", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // 4 Analytics Charts Section matching Web App (AiCharts.js)
            Text("AI Clinical Analytics & Trends", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold, color = AiDarkBlue)
            Spacer(modifier = Modifier.height(8.dp))

            Column(verticalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.padding(bottom = 14.dp)) {
                // Chart 1: Donut Chart - Overall Risk Distribution
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Text("Overall Patient Risk Distribution", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = AiDarkBlue)
                        Text("Low vs Moderate vs High Risk Patient Stratification", fontSize = 10.5.sp, color = TextSecondary)
                        Spacer(modifier = Modifier.height(12.dp))
                        DoughnutRiskChart(low = lowRiskCount, med = mediumRiskCount, high = highRiskCount)
                    }
                }

                // Chart 2: Bar Chart - Disease Risk Breakdown
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Text("Disease Risk Factor Breakdown", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = AiDarkBlue)
                        Text("Patients Flagged Across Key Non-Communicable Diseases", fontSize = 10.5.sp, color = TextSecondary)
                        Spacer(modifier = Modifier.height(12.dp))
                        DiseaseBarChart(
                            htn = htnRiskCount,
                            diab = diabetesRiskCount,
                            anemia = anemiaRiskCount,
                            obesity = uniqueRecords.count { it.isObesityRisk() },
                            maternal = pregnancyRiskCount,
                            malnutrition = childMalnutritionCount
                        )
                    }
                }

                // Chart 3: Bar Chart - Village High-Risk Comparison
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Text("Village High-Risk Cohort Comparison", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = AiDarkBlue)
                        Text("Geographic Cluster of High & Moderate Risk Patients", fontSize = 10.5.sp, color = TextSecondary)
                        Spacer(modifier = Modifier.height(12.dp))
                        VillageBarChart(records = uniqueRecords)
                    }
                }

                // Chart 4: Line Chart - Monthly AI Identification Trend
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Text("Monthly AI Identification Trend", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = AiDarkBlue)
                        Text("Cumulative High-Risk Early Detections", fontSize = 10.5.sp, color = TextSecondary)
                        Spacer(modifier = Modifier.height(12.dp))
                        MonthlyTrendLineChart(records = uniqueRecords)
                    }
                }
            }

            // AI Risk Prediction Registry Table Card Header & Toolbar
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
                        Column {
                            Text("AI Risk Prediction Registry", fontSize = 15.sp, fontWeight = FontWeight.ExtraBold, color = AiDarkBlue)
                            Text("Showing ${filteredRecords.size} of $totalAnalyzed records", fontSize = 11.sp, color = TextSecondary)
                        }

                        IconButton(onClick = { showFilterSheet = true }) {
                            Icon(Icons.Default.FilterList, contentDescription = "Filters", tint = AiHeaderBlue)
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    OutlinedTextField(
                        value = searchQuery,
                        onValueChange = { searchQuery = it },
                        modifier = Modifier.fillMaxWidth(),
                        placeholder = { Text("Search Name, Patient ID, Village, Condition...", fontSize = 13.sp) },
                        leadingIcon = { Icon(Icons.Default.Search, contentDescription = "Search", tint = AiHeaderBlue) },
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
                            focusedBorderColor = AiHeaderBlue
                        ),
                        singleLine = true
                    )

                    Spacer(modifier = Modifier.height(8.dp))

                    // Quick Risk Level Filter Chips
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        val riskLevels = listOf("All Risk Levels", "High Risk", "Medium Risk", "Low Risk")
                        items(riskLevels) { lvl ->
                            FilterChip(
                                selected = selectedRiskFilter == lvl,
                                onClick = { selectedRiskFilter = lvl },
                                label = { Text(lvl, fontSize = 11.sp) }
                            )
                        }
                    }
                }
            }

            // View Mode Header & Registry Data Cards / Table
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 8.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Risk Records (${filteredRecords.size})",
                    fontSize = 15.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = AiDarkBlue
                )

                Row(verticalAlignment = Alignment.CenterVertically) {
                    FilterChip(
                        selected = viewMode == "Card",
                        onClick = { viewMode = "Card" },
                        label = { Text("Card") },
                        leadingIcon = { Icon(Icons.Default.ViewAgenda, contentDescription = null, modifier = Modifier.size(14.dp)) }
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    FilterChip(
                        selected = viewMode == "Table",
                        onClick = { viewMode = "Table" },
                        label = { Text("Table") },
                        leadingIcon = { Icon(Icons.Default.TableChart, contentDescription = null, modifier = Modifier.size(14.dp)) }
                    )
                }
            }

            // Main Records Container Card
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                elevation = CardDefaults.cardElevation(defaultElevation = 3.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    if (isLoadingRisk) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(180.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                CircularProgressIndicator(color = AiHeaderBlue)
                                Spacer(modifier = Modifier.height(12.dp))
                                Text("Running AI Risk Stratification...", fontSize = 13.sp, color = AiHeaderBlue, fontWeight = FontWeight.Bold)
                            }
                        }
                    } else if (uniqueRecords.isEmpty()) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 36.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Icon(Icons.Default.Memory, contentDescription = null, tint = AiHeaderBlue, modifier = Modifier.size(44.dp))
                                Spacer(modifier = Modifier.height(8.dp))
                                Text("No AI risk assessments available.", fontSize = 16.sp, fontWeight = FontWeight.Bold, color = AiDarkBlue)
                                Spacer(modifier = Modifier.height(4.dp))
                                Text("Run a risk assessment to calculate patient risk scores.", fontSize = 12.sp, color = TextSecondary)
                                Spacer(modifier = Modifier.height(14.dp))
                                Button(
                                    onClick = { showAssessmentModal = true },
                                    colors = ButtonDefaults.buttonColors(containerColor = AiHeaderBlue)
                                ) {
                                    Icon(Icons.Default.Add, contentDescription = null)
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text("Run First AI Risk Assessment")
                                }
                            }
                        }
                    } else if (filteredRecords.isEmpty()) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 28.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Text("No matching risk assessments found.", fontSize = 15.sp, fontWeight = FontWeight.Bold, color = AiDarkBlue)
                                Spacer(modifier = Modifier.height(4.dp))
                                Text("No home visits or risk assessments match your active search filter.", fontSize = 12.sp, color = TextSecondary)
                            }
                        }
                    } else if (viewMode == "Card") {
                        // Mobile-optimized Card List
                        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            filteredRecords.forEach { record ->
                                WebAiRiskCardRow(
                                    record = record,
                                    onViewReport = {
                                        selectedRecordDetails = record
                                        showReportModal = true
                                    },
                                    onDelete = {
                                        recordToDelete = record
                                    }
                                )
                            }
                        }
                    } else {
                        // Web Table Layout
                        val horizontalScrollState = rememberScrollState()
                        Column(modifier = Modifier.fillMaxWidth()) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .horizontalScroll(horizontalScrollState)
                            ) {
                                Column {
                                    Row(
                                        modifier = Modifier
                                            .background(Color(0xFFF4F8FC))
                                            .padding(vertical = 12.dp, horizontal = 8.dp),
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text("PATIENT ID", modifier = Modifier.width(100.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = AiDarkBlue)
                                        Text("PATIENT NAME", modifier = Modifier.width(140.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = AiDarkBlue)
                                        Text("TYPE", modifier = Modifier.width(110.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = AiDarkBlue)
                                        Text("VILLAGE", modifier = Modifier.width(110.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = AiDarkBlue)
                                        Text("RISK LEVEL", modifier = Modifier.width(100.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = AiDarkBlue)
                                        Text("SCORE", modifier = Modifier.width(70.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = AiDarkBlue)
                                        Text("DATE", modifier = Modifier.width(100.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = AiDarkBlue)
                                        Text("ACTIONS", modifier = Modifier.width(140.dp), fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = AiDarkBlue)
                                    }

                                    HorizontalDivider(color = Color(0xFFE0E0E0))

                                    filteredRecords.forEach { record ->
                                        Row(
                                            modifier = Modifier
                                                .clickable {
                                                    selectedRecordDetails = record
                                                    showReportModal = true
                                                }
                                                .padding(vertical = 10.dp, horizontal = 8.dp),
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Text(record.getDisplayPatientId(), modifier = Modifier.width(100.dp), fontSize = 12.sp, fontWeight = FontWeight.Bold, color = DeepPurple)
                                            Text(record.getDisplayPatientName(), modifier = Modifier.width(140.dp), fontSize = 12.sp, fontWeight = FontWeight.Bold, color = AiDarkBlue)
                                            Text(record.getDisplayPatientType(), modifier = Modifier.width(110.dp), fontSize = 11.sp, color = TextSecondary)
                                            Text(record.getDisplayVillage(), modifier = Modifier.width(110.dp), fontSize = 11.sp, color = TextSecondary)

                                            val lvlColor = when (record.getNormalizedLevel()) {
                                                "HIGH" -> AlertRed
                                                "MEDIUM" -> WarmOrange
                                                else -> Color(0xFF2E7D32)
                                            }
                                            Surface(shape = RoundedCornerShape(6.dp), color = lvlColor.copy(alpha = 0.12f), modifier = Modifier.width(100.dp)) {
                                                Text(record.getDisplayLevel(), fontSize = 11.sp, fontWeight = FontWeight.Bold, color = lvlColor, modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp))
                                            }

                                            Text("${record.getDisplayScore()}%", modifier = Modifier.width(70.dp), fontSize = 12.sp, fontWeight = FontWeight.Bold, color = lvlColor)
                                            Text(record.getDisplayDate(), modifier = Modifier.width(100.dp), fontSize = 11.sp, color = TextSecondary)

                                            Row(modifier = Modifier.width(140.dp)) {
                                                IconButton(
                                                    onClick = {
                                                        selectedRecordDetails = record
                                                        showReportModal = true
                                                    },
                                                    modifier = Modifier.size(30.dp)
                                                ) {
                                                    Icon(Icons.Default.Visibility, contentDescription = "View Report", tint = AiHeaderBlue, modifier = Modifier.size(16.dp))
                                                }
                                                IconButton(
                                                    onClick = { recordToDelete = record },
                                                    modifier = Modifier.size(30.dp)
                                                ) {
                                                    Icon(Icons.Default.Delete, contentDescription = "Delete", tint = AlertRed, modifier = Modifier.size(16.dp))
                                                }
                                            }
                                        }
                                        HorizontalDivider(color = Color(0xFFF0F0F0))
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    // 1. Delete Confirmation Dialog matching Web ConfirmModal
    if (recordToDelete != null) {
        AlertDialog(
            onDismissRequest = { recordToDelete = null },
            title = { Text("Delete AI Risk Assessment?", fontWeight = FontWeight.Bold, fontSize = 16.sp, color = AiDarkBlue) },
            text = {
                Text(
                    text = "Are you sure you want to delete the AI risk prediction assessment for \"${recordToDelete?.getDisplayPatientName()}\"?",
                    fontSize = 13.sp,
                    color = TextSecondary
                )
            },
            confirmButton = {
                Button(
                    onClick = {
                        val recId = recordToDelete?.getDisplayId() ?: ""
                        recordToDelete = null
                        viewModel.deleteRiskPrediction(
                            recordId = recId,
                            onSuccess = {
                                scope.launch {
                                    snackbarHostState.showSnackbar("AI Risk Assessment Deleted Successfully")
                                }
                            },
                            onError = { err ->
                                scope.launch {
                                    snackbarHostState.showSnackbar(err)
                                }
                            }
                        )
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = AlertRed)
                ) {
                    Text("Delete", fontWeight = FontWeight.Bold)
                }
            },
            dismissButton = {
                OutlinedButton(onClick = { recordToDelete = null }) {
                    Text("Cancel")
                }
            }
        )
    }

    // 2. Mobile Filter Bottom Sheet
    if (showFilterSheet) {
        ModalBottomSheet(onDismissRequest = { showFilterSheet = false }) {
            Column(modifier = Modifier.padding(16.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("Filter Risk Registry", fontSize = 16.sp, fontWeight = FontWeight.Bold, color = AiDarkBlue)
                    TextButton(onClick = {
                        selectedRiskFilter = "All Risk Levels"
                        selectedVillageFilter = "All Villages"
                        selectedPatientTypeFilter = "All Patient Types"
                        selectedDiseaseFilter = "All Diseases"
                    }) {
                        Text("Reset All", fontSize = 12.sp, color = AlertRed, fontWeight = FontWeight.Bold)
                    }
                }

                Spacer(modifier = Modifier.height(10.dp))

                Text("Risk Level", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.padding(vertical = 4.dp)) {
                    items(listOf("All Risk Levels", "High Risk", "Medium Risk", "Low Risk")) { lvl ->
                        FilterChip(
                            selected = selectedRiskFilter == lvl,
                            onClick = { selectedRiskFilter = lvl },
                            label = { Text(lvl, fontSize = 11.sp) }
                        )
                    }
                }

                Spacer(modifier = Modifier.height(8.dp))
                Text("Village", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.padding(vertical = 4.dp)) {
                    items(villagesList) { vil ->
                        FilterChip(
                            selected = selectedVillageFilter == vil,
                            onClick = { selectedVillageFilter = vil },
                            label = { Text(vil, fontSize = 11.sp) }
                        )
                    }
                }

                Spacer(modifier = Modifier.height(8.dp))
                Text("Patient Type", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.padding(vertical = 4.dp)) {
                    items(listOf("All Patient Types", "General Patient", "Maternal Health", "Child Health")) { pt ->
                        FilterChip(
                            selected = selectedPatientTypeFilter == pt,
                            onClick = { selectedPatientTypeFilter = pt },
                            label = { Text(pt, fontSize = 11.sp) }
                        )
                    }
                }

                Spacer(modifier = Modifier.height(8.dp))
                Text("Disease Risk Category", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.padding(vertical = 4.dp)) {
                    items(listOf("All Diseases", "Hypertension", "Diabetes", "Anemia", "Obesity", "Maternal", "Malnutrition")) { dis ->
                        FilterChip(
                            selected = selectedDiseaseFilter == dis,
                            onClick = { selectedDiseaseFilter = dis },
                            label = { Text(dis, fontSize = 11.sp) }
                        )
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))
                Button(
                    onClick = { showFilterSheet = false },
                    modifier = Modifier.fillMaxWidth(),
                    colors = ButtonDefaults.buttonColors(containerColor = AiHeaderBlue)
                ) {
                    Text("Apply Filters", fontWeight = FontWeight.Bold)
                }
            }
        }
    }

    // 3. Run AI Risk Assessment Form Modal
    if (showAssessmentModal) {
        FullWebAiRiskCalculatorModal(
            onClose = { showAssessmentModal = false },
            patientsList = patients,
            workerId = workerId,
            onCalculate = { req ->
                viewModel.predictRisk(
                    request = req,
                    onSuccess = { resp ->
                        showAssessmentModal = false
                        scope.launch {
                            snackbarHostState.showSnackbar("AI Risk Assessment Completed Successfully.")
                        }
                    },
                    onError = { err ->
                        scope.launch {
                            snackbarHostState.showSnackbar(err)
                        }
                    }
                )
            }
        )
    }

    // 4. Clinical AI Patient Risk Report Modal
    if (showReportModal && selectedRecordDetails != null) {
        FullWebAiRiskReportModal(
            record = selectedRecordDetails!!,
            workerId = workerId,
            onClose = { showReportModal = false }
        )
    }
}

// -------------------------------------------------------------------------
// WEB STAT CARD COMPONENT
// -------------------------------------------------------------------------
@Composable
fun WebAiStatCard(
    title: String,
    count: Int,
    subtitle: String,
    accentColor: Color,
    icon: ImageVector
) {
    Card(
        modifier = Modifier
            .width(180.dp)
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
                Text(text = title, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = TextPrimary, maxLines = 1)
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

// -------------------------------------------------------------------------
// REGISTRY CARD ROW VIEW (Mobile Optimized)
// -------------------------------------------------------------------------
@Composable
fun WebAiRiskCardRow(
    record: RiskRecord,
    onViewReport: () -> Unit,
    onDelete: () -> Unit
) {
    val lvlColor = when (record.getNormalizedLevel()) {
        "HIGH" -> AlertRed
        "MEDIUM" -> WarmOrange
        else -> Color(0xFF2E7D32)
    }

    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        border = BorderStroke(1.dp, Color(0xFFECEFF1))
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Surface(modifier = Modifier.size(32.dp), shape = CircleShape, color = AiHeaderBlue) {
                        Box(contentAlignment = Alignment.Center) {
                            Text(record.getDisplayPatientName().take(1).uppercase(), color = Color.White, fontWeight = FontWeight.Bold)
                        }
                    }
                    Spacer(modifier = Modifier.width(10.dp))
                    Column {
                        Text(record.getDisplayPatientName(), fontSize = 14.sp, fontWeight = FontWeight.Bold, color = AiDarkBlue)
                        Text("${record.getDisplayPatientId()} • ${record.getDisplayPatientType()}", fontSize = 11.sp, color = TextSecondary)
                    }
                }

                Surface(shape = RoundedCornerShape(6.dp), color = lvlColor.copy(alpha = 0.12f)) {
                    Text(
                        text = "${record.getDisplayLevel()} (${record.getDisplayScore()}%)",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = lvlColor,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.height(8.dp))
            HorizontalDivider(color = Color(0xFFF5F5F5))
            Spacer(modifier = Modifier.height(8.dp))

            Text("Village: ${record.getDisplayVillage()}", fontSize = 11.sp, color = TextSecondary)
            Text("Possible Condition: ${record.getDisplayCondition()}", fontSize = 11.5.sp, color = Color(0xFF37474F))
            Text("Recommendation: ${record.getDisplayRecommendation()}", fontSize = 11.sp, color = TextSecondary, maxLines = 2)
            Text("Date: ${record.getDisplayDate()}", fontSize = 10.5.sp, color = TextSecondary)

            Spacer(modifier = Modifier.height(10.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.End,
                verticalAlignment = Alignment.CenterVertically
            ) {
                OutlinedButton(
                    onClick = onDelete,
                    shape = RoundedCornerShape(8.dp),
                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                    colors = ButtonDefaults.outlinedButtonColors(contentColor = AlertRed),
                    border = BorderStroke(1.dp, AlertRed.copy(alpha = 0.5f))
                ) {
                    Icon(Icons.Default.Delete, contentDescription = "Delete", modifier = Modifier.size(14.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("Delete", fontSize = 11.sp)
                }

                Spacer(modifier = Modifier.width(8.dp))

                Button(
                    onClick = onViewReport,
                    shape = RoundedCornerShape(8.dp),
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 4.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = AiHeaderBlue)
                ) {
                    Icon(Icons.Default.Visibility, contentDescription = "View AI Report", modifier = Modifier.size(14.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("View AI Report", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}

// -------------------------------------------------------------------------
// NATIVE CANVAS CHARTS MATCHING WEB AI CHARTS
// -------------------------------------------------------------------------

@Composable
fun DoughnutRiskChart(low: Int, med: Int, high: Int) {
    val total = (low + med + high).coerceAtLeast(1)
    val lowAngle = (low.toFloat() / total) * 360f
    val medAngle = (med.toFloat() / total) * 360f
    val highAngle = (high.toFloat() / total) * 360f

    Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.fillMaxWidth()) {
        Box(modifier = Modifier.size(160.dp), contentAlignment = Alignment.Center) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                val strokeWidth = 32.dp.toPx()
                val diameter = size.minDimension - strokeWidth
                val topLeftOffset = Offset(strokeWidth / 2, strokeWidth / 2)
                val arcSize = Size(diameter, diameter)

                var startAngle = -90f

                // Low Risk (Green)
                if (lowAngle > 0) {
                    drawArc(
                        color = Color(0xFF4CAF50),
                        startAngle = startAngle,
                        sweepAngle = lowAngle,
                        useCenter = false,
                        topLeft = topLeftOffset,
                        size = arcSize,
                        style = Stroke(width = strokeWidth)
                    )
                    startAngle += lowAngle
                }

                // Medium Risk (Orange)
                if (medAngle > 0) {
                    drawArc(
                        color = Color(0xFFFF9800),
                        startAngle = startAngle,
                        sweepAngle = medAngle,
                        useCenter = false,
                        topLeft = topLeftOffset,
                        size = arcSize,
                        style = Stroke(width = strokeWidth)
                    )
                    startAngle += medAngle
                }

                // High Risk (Red)
                if (highAngle > 0) {
                    drawArc(
                        color = Color(0xFFF44336),
                        startAngle = startAngle,
                        sweepAngle = highAngle,
                        useCenter = false,
                        topLeft = topLeftOffset,
                        size = arcSize,
                        style = Stroke(width = strokeWidth)
                    )
                }
            }

            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text("$total", fontSize = 20.sp, fontWeight = FontWeight.ExtraBold, color = AiDarkBlue)
                Text("Total", fontSize = 10.sp, color = TextSecondary)
            }
        }

        Spacer(modifier = Modifier.height(10.dp))

        Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
            LegendItem("Low Risk ($low)", Color(0xFF4CAF50))
            LegendItem("Moderate ($med)", Color(0xFFFF9800))
            LegendItem("High Risk ($high)", Color(0xFFF44336))
        }
    }
}

@Composable
fun LegendItem(label: String, color: Color) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Box(modifier = Modifier.size(8.dp).clip(CircleShape).background(color))
        Spacer(modifier = Modifier.width(4.dp))
        Text(label, fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color(0xFF37474F))
    }
}

@Composable
fun DiseaseBarChart(htn: Int, diab: Int, anemia: Int, obesity: Int, maternal: Int, malnutrition: Int) {
    val categories = listOf("Hypertension", "Diabetes", "Anemia", "Obesity", "Maternal", "Malnutrition")
    val values = listOf(htn, diab, anemia, obesity, maternal, malnutrition)
    val colors = listOf(Color(0xFF0288D1), Color(0xFF009688), Color(0xFFE91E63), Color(0xFF9C27B0), Color(0xFFF44336), Color(0xFFED6C02))
    val maxVal = values.maxOrNull()?.coerceAtLeast(1) ?: 1

    Column(modifier = Modifier.fillMaxWidth()) {
        values.forEachIndexed { idx, valCount ->
            Row(
                modifier = Modifier.fillMaxWidth().padding(vertical = 3.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(categories[idx], fontSize = 11.sp, fontWeight = FontWeight.Bold, color = TextPrimary, modifier = Modifier.width(90.dp))
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .height(16.dp)
                        .clip(RoundedCornerShape(4.dp))
                        .background(Color(0xFFF0F0F0))
                ) {
                    val fraction = (valCount.toFloat() / maxVal).coerceIn(0.05f, 1f)
                    Box(
                        modifier = Modifier
                            .fillMaxHeight()
                            .fillMaxWidth(fraction)
                            .clip(RoundedCornerShape(4.dp))
                            .background(colors[idx])
                    )
                }
                Spacer(modifier = Modifier.width(8.dp))
                Text("$valCount", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = colors[idx], modifier = Modifier.width(24.dp))
            }
        }
    }
}

@Composable
fun VillageBarChart(records: List<RiskRecord>) {
    val villageCounts = remember(records) {
        val map = mutableMapOf<String, Int>()
        records.forEach { r ->
            val v = r.getDisplayVillage()
            if (r.getNormalizedLevel() == "HIGH" || r.getNormalizedLevel() == "MEDIUM") {
                map[v] = (map[v] ?: 0) + 1
            }
        }
        if (map.isEmpty()) map["Sakibanda"] = 0
        map
    }

    val maxVal = villageCounts.values.maxOrNull()?.coerceAtLeast(1) ?: 1

    Column(modifier = Modifier.fillMaxWidth()) {
        villageCounts.forEach { (vil, valCount) ->
            Row(
                modifier = Modifier.fillMaxWidth().padding(vertical = 3.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(vil, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = TextPrimary, modifier = Modifier.width(90.dp))
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .height(16.dp)
                        .clip(RoundedCornerShape(4.dp))
                        .background(Color(0xFFF0F0F0))
                ) {
                    val fraction = (valCount.toFloat() / maxVal).coerceIn(0.05f, 1f)
                    Box(
                        modifier = Modifier
                            .fillMaxHeight()
                            .fillMaxWidth(fraction)
                            .clip(RoundedCornerShape(4.dp))
                            .background(Color(0xFFF44336))
                    )
                }
                Spacer(modifier = Modifier.width(8.dp))
                Text("$valCount", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFFF44336), modifier = Modifier.width(24.dp))
            }
        }
    }
}

@Composable
fun MonthlyTrendLineChart(records: List<RiskRecord>) {
    val months = listOf("Mar", "Apr", "May", "Jun", "Jul", "Aug")
    val counts = remember(records) {
        val arr = IntArray(6) { 0 }
        records.forEach { r ->
            val d = r.getDisplayDate()
            if (d.length >= 7) {
                val m = d.substring(5, 7).toIntOrNull() ?: 8
                val idx = (m - 3).coerceIn(0, 5)
                arr[idx]++
            }
        }
        arr
    }

    val maxVal = counts.maxOrNull()?.coerceAtLeast(1) ?: 1

    Column(modifier = Modifier.fillMaxWidth()) {
        Box(modifier = Modifier.fillMaxWidth().height(100.dp)) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                val width = size.width
                val height = size.height
                val stepX = width / (months.size - 1)

                val points = counts.mapIndexed { idx, valCount ->
                    val x = idx * stepX
                    val y = height - (valCount.toFloat() / maxVal * (height - 20.dp.toPx())) - 10.dp.toPx()
                    Offset(x, y)
                }

                // Fill Area Under Line
                val fillPath = Path().apply {
                    moveTo(0f, height)
                    points.forEach { lineTo(it.x, it.y) }
                    lineTo(width, height)
                    close()
                }
                drawPath(path = fillPath, color = Color(0xFFF44336).copy(alpha = 0.1f))

                // Line Stroke
                val strokePath = Path().apply {
                    points.forEachIndexed { idx, pt ->
                        if (idx == 0) moveTo(pt.x, pt.y) else lineTo(pt.x, pt.y)
                    }
                }
                drawPath(path = strokePath, color = Color(0xFFF44336), style = Stroke(width = 3.dp.toPx()))

                // Data Points
                points.forEach { pt ->
                    drawCircle(color = Color(0xFFF44336), radius = 5.dp.toPx(), center = pt)
                    drawCircle(color = Color.White, radius = 2.5.dp.toPx(), center = pt)
                }
            }
        }

        Spacer(modifier = Modifier.height(6.dp))

        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            months.forEachIndexed { idx, m ->
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(m, fontSize = 10.sp, fontWeight = FontWeight.Bold, color = TextSecondary)
                    Text("${counts[idx]}", fontSize = 10.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFFF44336))
                }
            }
        }
    }
}

// -------------------------------------------------------------------------
// RUN AI RISK CALCULATOR MODAL FORM
// -------------------------------------------------------------------------
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FullWebAiRiskCalculatorModal(
    onClose: () -> Unit,
    patientsList: List<Patient>,
    workerId: String,
    onCalculate: (RiskPredictRequest) -> Unit
) {
    var selectedPatient by remember { mutableStateOf<Patient?>(null) }
    var patientName by remember { mutableStateOf("") }
    var patientId by remember { mutableStateOf("") }
    var age by remember { mutableStateOf("30") }
    var gender by remember { mutableStateOf("Female") }
    var village by remember { mutableStateOf("Sakibanda") }

    var weight by remember { mutableStateOf("60.0") }
    var height by remember { mutableStateOf("160.0") }
    var systolic by remember { mutableStateOf("120.0") }
    var diastolic by remember { mutableStateOf("80.0") }
    var sugar by remember { mutableStateOf("95.0") }
    var hb by remember { mutableStateOf("12.5") }

    var isPregnant by remember { mutableStateOf(false) }
    var childGrowthStatus by remember { mutableStateOf("Normal") }
    var medicalHistory by remember { mutableStateOf("") }

    var isSubmitting by remember { mutableStateOf(false) }

    AlertDialog(
        onDismissRequest = { if (!isSubmitting) onClose() },
        confirmButton = {},
        dismissButton = {},
        title = {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("Run AI Risk Assessment", fontSize = 16.sp, fontWeight = FontWeight.ExtraBold, color = AiDarkBlue)
                IconButton(onClick = onClose, enabled = !isSubmitting) {
                    Icon(Icons.Default.Close, contentDescription = "Close")
                }
            }
        },
        text = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Text("Select Registered Patient", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = AiHeaderBlue)

                if (patientsList.isNotEmpty()) {
                    var patientExpanded by remember { mutableStateOf(false) }
                    ExposedDropdownMenuBox(
                        expanded = patientExpanded,
                        onExpandedChange = { if (!isSubmitting) patientExpanded = !patientExpanded }
                    ) {
                        OutlinedTextField(
                            value = if (selectedPatient != null) "${selectedPatient?.getDisplayName()} (${selectedPatient?.getDisplayId()})" else "Choose Patient...",
                            onValueChange = {},
                            readOnly = true,
                            modifier = Modifier.fillMaxWidth().menuAnchor(),
                            trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = patientExpanded) },
                            shape = RoundedCornerShape(8.dp)
                        )
                        ExposedDropdownMenu(
                            expanded = patientExpanded,
                            onDismissRequest = { patientExpanded = false }
                        ) {
                            patientsList.forEach { p ->
                                DropdownMenuItem(
                                    text = { Text("${p.getDisplayName()} (${p.getDisplayId()}) - ${p.getDisplayVillage()}") },
                                    onClick = {
                                        selectedPatient = p
                                        patientName = p.getDisplayName()
                                        patientId = p.getDisplayId()
                                        age = p.age.toString().ifBlank { "30" }
                                        gender = (p.gender ?: "Female").ifBlank { "Female" }
                                        village = p.getDisplayVillage()
                                        patientExpanded = false
                                    }
                                )
                            }
                        }
                    }
                } else {
                    Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFFFF3E0), modifier = Modifier.fillMaxWidth()) {
                        Text("No registered patients are available. Please register a patient before running a risk assessment.", fontSize = 11.sp, color = AiOrange, modifier = Modifier.padding(10.dp))
                    }
                }

                OutlinedTextField(
                    value = patientName,
                    onValueChange = { patientName = it },
                    label = { Text("Patient Name") },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(8.dp)
                )

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = patientId,
                        onValueChange = { patientId = it },
                        label = { Text("Patient ID") },
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(8.dp)
                    )
                    OutlinedTextField(
                        value = age,
                        onValueChange = { age = it },
                        label = { Text("Age (Yrs)") },
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(8.dp)
                    )
                }

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = gender,
                        onValueChange = { gender = it },
                        label = { Text("Gender") },
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(8.dp)
                    )
                    OutlinedTextField(
                        value = village,
                        onValueChange = { village = it },
                        label = { Text("Village") },
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(8.dp)
                    )
                }

                Text("Physical Vitals & Clinical Laboratory Indicators", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = AiHeaderBlue)

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = weight,
                        onValueChange = { weight = it },
                        label = { Text("Weight (kg)") },
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(8.dp)
                    )
                    OutlinedTextField(
                        value = height,
                        onValueChange = { height = it },
                        label = { Text("Height (cm)") },
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(8.dp)
                    )
                }

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = systolic,
                        onValueChange = { systolic = it },
                        label = { Text("Systolic BP") },
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(8.dp)
                    )
                    OutlinedTextField(
                        value = diastolic,
                        onValueChange = { diastolic = it },
                        label = { Text("Diastolic BP") },
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(8.dp)
                    )
                }

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = sugar,
                        onValueChange = { sugar = it },
                        label = { Text("Fasting Sugar (mg/dL)") },
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(8.dp)
                    )
                    OutlinedTextField(
                        value = hb,
                        onValueChange = { hb = it },
                        label = { Text("Hb (g/dL)") },
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(8.dp)
                    )
                }

                Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
                    Checkbox(checked = isPregnant, onCheckedChange = { isPregnant = it }, enabled = !isSubmitting)
                    Text("Pregnancy Status (Pregnant Mother)", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                }

                OutlinedTextField(
                    value = childGrowthStatus,
                    onValueChange = { childGrowthStatus = it },
                    label = { Text("Child Growth Status (e.g. Normal, SAM, MAM)") },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(8.dp)
                )

                OutlinedTextField(
                    value = medicalHistory,
                    onValueChange = { medicalHistory = it },
                    label = { Text("Medical History / Comorbidities") },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(8.dp)
                )

                Spacer(modifier = Modifier.height(10.dp))

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                    OutlinedButton(onClick = onClose, enabled = !isSubmitting) {
                        Text("Cancel")
                    }
                    Spacer(modifier = Modifier.width(8.dp))
                    Button(
                        onClick = {
                            if (patientName.isBlank()) return@Button
                            isSubmitting = true
                            val req = RiskPredictRequest(
                                patientName = patientName,
                                patientId = patientId.ifBlank { null },
                                age = age.toDoubleOrNull() ?: 30.0,
                                gender = gender.ifBlank { "Female" },
                                village = village.ifBlank { "Sakibanda" },
                                weight = weight.toDoubleOrNull() ?: 60.0,
                                height = height.toDoubleOrNull() ?: 160.0,
                                systolic = systolic.toDoubleOrNull() ?: 120.0,
                                diastolic = diastolic.toDoubleOrNull() ?: 80.0,
                                sugar = sugar.toDoubleOrNull() ?: 95.0,
                                hb = hb.toDoubleOrNull() ?: 12.5,
                                isPregnant = isPregnant,
                                childGrowthStatus = childGrowthStatus.ifBlank { "Normal" },
                                workerId = workerId
                            )
                            onCalculate(req)
                        },
                        enabled = !isSubmitting && patientName.isNotBlank(),
                        colors = ButtonDefaults.buttonColors(containerColor = AiHeaderBlue)
                    ) {
                        if (isSubmitting) {
                            CircularProgressIndicator(color = Color.White, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                        }
                        Text("Run AI Risk Assessment", fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    )
}

// -------------------------------------------------------------------------
// CLINICAL AI PATIENT RISK REPORT MODAL
// -------------------------------------------------------------------------
@Composable
fun FullWebAiRiskReportModal(
    record: RiskRecord,
    workerId: String,
    onClose: () -> Unit
) {
    val context = LocalContext.current
    val lvlColor = when (record.getNormalizedLevel()) {
        "HIGH" -> AlertRed
        "MEDIUM" -> WarmOrange
        else -> Color(0xFF2E7D32)
    }

    AlertDialog(
        onDismissRequest = onClose,
        confirmButton = {},
        dismissButton = {},
        title = {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text("Clinical AI Patient Risk Report", fontSize = 16.sp, fontWeight = FontWeight.ExtraBold, color = AiDarkBlue)
                    Text("Decision-Support Indicators for Early MO Intervention", fontSize = 10.5.sp, color = TextSecondary)
                }
                IconButton(onClick = onClose) {
                    Icon(Icons.Default.Close, contentDescription = "Close")
                }
            }
        },
        text = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                // Demographics Card
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(10.dp),
                    colors = CardDefaults.cardColors(containerColor = Color(0xFFF4F8FC)),
                    border = BorderStroke(1.dp, Color(0xFFE3F2FD))
                ) {
                    Column(modifier = Modifier.padding(12.dp)) {
                        Text("${record.getDisplayPatientName()} (${record.getDisplayPatientId()})", fontSize = 15.sp, fontWeight = FontWeight.ExtraBold, color = AiDarkBlue)
                        Text("Age / Sex: ${record.getDisplayAge()} Yrs / ${record.getDisplayGender()}", fontSize = 11.sp, color = Color(0xFF37474F))
                        Text("Village: ${record.getDisplayVillage()} • Patient Type: ${record.getDisplayPatientType()}", fontSize = 11.sp, color = Color(0xFF37474F))
                        Text("ASHA Worker: ${record.getDisplayWorkerId()} • Date: ${record.getDisplayDate()}", fontSize = 11.sp, color = TextSecondary)
                    }
                }

                // Risk Overview Box
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(10.dp),
                    colors = CardDefaults.cardColors(containerColor = lvlColor),
                ) {
                    Row(
                        modifier = Modifier.padding(14.dp).fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text("OVERALL HEALTH RISK SCORE", fontSize = 10.sp, fontWeight = FontWeight.ExtraBold, color = Color.White.copy(alpha = 0.9f))
                            Text("${record.getDisplayScore()}%", fontSize = 24.sp, fontWeight = FontWeight.ExtraBold, color = Color.White)
                        }
                        Surface(shape = RoundedCornerShape(6.dp), color = Color.White) {
                            Text("${record.getDisplayLevel().uppercase()} RISK LEVEL", fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = lvlColor, modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp))
                        }
                    }
                }

                // Model Engine Meta
                Text("Model Engine: ${record.getModelEngine()} • Assessment ID: ${record.getDisplayId()}", fontSize = 10.5.sp, color = TextSecondary)

                // Clinical Parameters Analyzed Table
                Text("Clinical Parameters Analyzed", fontSize = 12.5.sp, fontWeight = FontWeight.Bold, color = AiDarkBlue)
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(8.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    border = BorderStroke(1.dp, Color(0xFFE0E0E0))
                ) {
                    Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        ParamRow("Blood Pressure", "${record.fetchSystolic()}/${record.fetchDiastolic()} mmHg", "< 120/80 mmHg", if (record.isHypertensionRisk()) "Elevated" else "Normal")
                        ParamRow("Fasting Sugar", "${record.fetchSugar()} mg/dL", "70 - 99 mg/dL", if (record.isDiabetesRisk()) "Elevated" else "Normal")
                        ParamRow("Hemoglobin", "${record.fetchHb()} g/dL", "12.0 - 15.5 g/dL", if (record.isAnemiaRisk()) "Low" else "Normal")
                        ParamRow("BMI", "${record.fetchBmi()} kg/m²", "18.5 - 24.9 kg/m²", if (record.isObesityRisk()) "High" else "Normal")
                    }
                }

                // Possible Condition & Recommendation
                Text("Possible Condition", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = AiDarkBlue)
                Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFF5F5F5), modifier = Modifier.fillMaxWidth()) {
                    Text(record.getDisplayCondition(), fontSize = 11.5.sp, color = Color(0xFF37474F), modifier = Modifier.padding(10.dp))
                }

                Text("Recommendation", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = AiDarkBlue)
                Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFF5F5F5), modifier = Modifier.fillMaxWidth()) {
                    Text(record.getDisplayRecommendation(), fontSize = 11.5.sp, color = Color(0xFF37474F), modifier = Modifier.padding(10.dp))
                }

                // Individual Risk Indicators Breakdown
                Text("Individual Risk Indicators Breakdown", fontSize = 12.5.sp, fontWeight = FontWeight.Bold, color = AiDarkBlue)
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    RiskIndicatorChip("Hypertension", record.isHypertensionRisk(), Modifier.weight(1f))
                    RiskIndicatorChip("Diabetes", record.isDiabetesRisk(), Modifier.weight(1f))
                }
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    RiskIndicatorChip("Anemia", record.isAnemiaRisk(), Modifier.weight(1f))
                    RiskIndicatorChip("Obesity / BMI", record.isObesityRisk(), Modifier.weight(1f))
                }
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    RiskIndicatorChip("Maternal Risk", record.isPregnancyRisk(), Modifier.weight(1f))
                    RiskIndicatorChip("Child Malnutrition", record.isChildMalnutritionRisk(), Modifier.weight(1f))
                }

                Spacer(modifier = Modifier.height(12.dp))

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    OutlinedButton(onClick = onClose) {
                        Text("Close Report")
                    }

                    Button(
                        onClick = {
                            val shareIntent = Intent(Intent.ACTION_SEND).apply {
                                type = "text/plain"
                                putExtra(Intent.EXTRA_SUBJECT, "AI Health Risk Report - ${record.getDisplayPatientName()}")
                                putExtra(
                                    Intent.EXTRA_TEXT,
                                    "ASHA EHR CLINICAL AI RISK REPORT\nPatient: ${record.getDisplayPatientName()} (${record.getDisplayPatientId()})\nRisk Score: ${record.getDisplayScore()}%\nRisk Level: ${record.getDisplayLevel()}\nVillage: ${record.getDisplayVillage()}\nCondition: ${record.getDisplayCondition()}\nRecommendation: ${record.getDisplayRecommendation()}"
                                )
                            }
                            context.startActivity(Intent.createChooser(shareIntent, "Share Risk Report"))
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = AiHeaderBlue)
                    ) {
                        Icon(Icons.Default.Share, contentDescription = null, modifier = Modifier.size(14.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Export PDF Risk Report")
                    }
                }
            }
        }
    )
}

@Composable
fun ParamRow(label: String, valStr: String, normalStr: String, statusStr: String) {
    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
        Text(label, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
        Text("$valStr (Norm: $normalStr) • $statusStr", fontSize = 10.5.sp, color = TextSecondary)
    }
}

@Composable
fun RiskIndicatorChip(label: String, isHigh: Boolean, modifier: Modifier = Modifier) {
    val color = if (isHigh) AlertRed else Color(0xFF2E7D32)
    Surface(
        shape = RoundedCornerShape(6.dp),
        color = color.copy(alpha = 0.12f),
        modifier = modifier
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(label, fontSize = 10.5.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
            Text(if (isHigh) "High Risk" else "Low Risk", fontSize = 10.sp, fontWeight = FontWeight.ExtraBold, color = color)
        }
    }
}
