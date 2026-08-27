package com.example.ashaehrcompanion.ui.screens

import android.widget.Toast
import androidx.compose.animation.*
import androidx.compose.foundation.BorderStroke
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
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ashaehrcompanion.data.model.ChildRecord
import com.example.ashaehrcompanion.data.model.MaternalRecord
import com.example.ashaehrcompanion.data.model.Patient
import com.example.ashaehrcompanion.ui.components.*
import com.example.ashaehrcompanion.ui.theme.*
import com.example.ashaehrcompanion.util.PdfExporter
import com.example.ashaehrcompanion.viewmodel.AshaViewModel
import kotlinx.coroutines.launch
import java.io.File
import java.text.SimpleDateFormat
import java.util.*

val ReportsBlue = Color(0xFF0D47A1)
val ReportsPrimary = Color(0xFF1976D2)
val PdfRed = Color(0xFFD32F2F)
val ExcelGreen = Color(0xFF2E7D32)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ReportsScreen(
    viewModel: AshaViewModel,
    onBack: () -> Unit,
    onNavigate: (String) -> Unit
) {
    val context = LocalContext.current
    val workerId by viewModel.workerId.collectAsState()
    val isOnline by viewModel.isOnline.collectAsState()

    val rawPatients by viewModel.patients.collectAsState()
    val maternalRecords by viewModel.maternalRecords.collectAsState()
    val childRecords by viewModel.childRecords.collectAsState()
    val vaccinations by viewModel.vaccinations.collectAsState()
    val homeVisits by viewModel.homeVisits.collectAsState()
    val riskHistory by viewModel.riskHistory.collectAsState()
    val allConsultations by viewModel.allConsultations.collectAsState()

    // Canonical Patient filtering: ensure patients list ONLY contains patient records from patients collection
    val patients = remember(rawPatients) {
        rawPatients.filter { p ->
            val pId = p.patientId ?: p.id ?: ""
            !pId.startsWith("MTR", ignoreCase = true) && !pId.startsWith("PED", ignoreCase = true)
        }
    }

    var searchQuery by remember { mutableStateOf("") }
    var selectedDateFilter by remember { mutableStateOf("All Time") }
    var selectedVillageFilter by remember { mutableStateOf("All Villages") }
    var selectedGenderFilter by remember { mutableStateOf("All Genders") }

    var selectedTab by remember { mutableStateOf("Recent Patients") }
    var generatedPdfFile by remember { mutableStateOf<File?>(null) }
    var generatedCsvFile by remember { mutableStateOf<File?>(null) }
    var isGeneratingPdf by remember { mutableStateOf(false) }
    var showPdfDialog by remember { mutableStateOf(false) }
    var showExcelDialog by remember { mutableStateOf(false) }

    val snackbarHostState = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()

    LaunchedEffect(Unit) {
        viewModel.fetchPatients(workerId)
        viewModel.fetchMaternalRecords(workerId)
        viewModel.fetchChildRecords(workerId)
        viewModel.fetchVaccinations(workerId)
        viewModel.fetchHomeVisits(workerId)
        viewModel.fetchRiskPredictions(workerId)
        viewModel.fetchAllConsultations(workerId)
    }

    // Dynamic extraction of Villages for Filter dropdown
    val villagesList = remember(patients, maternalRecords, childRecords) {
        val list = mutableListOf<String>()
        patients.mapNotNull { it.village }.forEach { list.add(it) }
        maternalRecords.mapNotNull { it.village }.forEach { list.add(it) }
        childRecords.mapNotNull { it.village }.forEach { list.add(it) }
        listOf("All Villages") + list.filter { it.isNotBlank() }.distinct().sorted()
    }

    // Date Filter Logic matching Web App
    fun isDateInFilter(dateStr: String?): Boolean {
        if (dateStr.isNullOrBlank() || selectedDateFilter == "All Time") return true
        val recDate = try {
            if (dateStr.contains("T")) {
                SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).parse(dateStr.substringBefore("T"))
            } else {
                SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).parse(dateStr)
            }
        } catch (e: Exception) {
            null
        } ?: return true

        val calRec = Calendar.getInstance().apply { time = recDate }
        val calToday = Calendar.getInstance()

        return when (selectedDateFilter) {
            "Today" -> calRec.get(Calendar.YEAR) == calToday.get(Calendar.YEAR) &&
                    calRec.get(Calendar.DAY_OF_YEAR) == calToday.get(Calendar.DAY_OF_YEAR)
            "Last 7 Days" -> {
                val sevenDaysAgo = Calendar.getInstance().apply { add(Calendar.DAY_OF_YEAR, -7) }
                calRec.after(sevenDaysAgo)
            }
            "Last 30 Days" -> {
                val thirtyDaysAgo = Calendar.getInstance().apply { add(Calendar.DAY_OF_YEAR, -30) }
                calRec.after(thirtyDaysAgo)
            }
            "This Month" -> calRec.get(Calendar.YEAR) == calToday.get(Calendar.YEAR) &&
                    calRec.get(Calendar.MONTH) == calToday.get(Calendar.MONTH)
            else -> true
        }
    }

    // Filtered Datasets across all 4 filters
    val filteredPatients = remember(patients, searchQuery, selectedDateFilter, selectedVillageFilter, selectedGenderFilter) {
        patients.filter { p ->
            val q = searchQuery.lowercase().trim()
            val name = p.getDisplayName().lowercase()
            val pId = (p.patientId ?: p.id ?: "").lowercase()
            val vil = (p.village ?: "").lowercase()
            val phone = p.getDisplayPhone().lowercase()
            val g = (p.gender ?: "").lowercase()

            val matchesSearch = q.isBlank() || name.contains(q) || pId.contains(q) || vil.contains(q) || phone.contains(q)
            val matchesDate = isDateInFilter(p.createdAt)
            val matchesVillage = selectedVillageFilter == "All Villages" || vil.contains(selectedVillageFilter.lowercase())
            val matchesGender = when (selectedGenderFilter) {
                "Male" -> g == "male"
                "Female" -> g == "female"
                "Other" -> g != "male" && g != "female" && g.isNotBlank()
                else -> true
            }

            matchesSearch && matchesDate && matchesVillage && matchesGender
        }
    }

    val filteredMaternal = remember(maternalRecords, searchQuery, selectedDateFilter, selectedVillageFilter) {
        maternalRecords.filter { m ->
            val q = searchQuery.lowercase().trim()
            val name = (m.motherName ?: m.name ?: "").lowercase()
            val mId = (m.maternalId ?: m.patientId ?: m.id ?: "").lowercase()
            val vil = (m.village ?: "").lowercase()

            val matchesSearch = q.isBlank() || name.contains(q) || mId.contains(q) || vil.contains(q)
            val matchesDate = isDateInFilter(m.createdAt)
            val matchesVillage = selectedVillageFilter == "All Villages" || vil.contains(selectedVillageFilter.lowercase())

            matchesSearch && matchesDate && matchesVillage
        }
    }

    val filteredChildren = remember(childRecords, searchQuery, selectedDateFilter, selectedVillageFilter, selectedGenderFilter) {
        childRecords.filter { c ->
            val q = searchQuery.lowercase().trim()
            val name = (c.childName ?: c.name ?: "").lowercase()
            val cId = (c.childId ?: c.patientId ?: c.id ?: "").lowercase()
            val vil = (c.village ?: "").lowercase()
            val g = (c.gender ?: "").lowercase()

            val matchesSearch = q.isBlank() || name.contains(q) || cId.contains(q) || vil.contains(q)
            val matchesDate = isDateInFilter(c.createdAt)
            val matchesVillage = selectedVillageFilter == "All Villages" || vil.contains(selectedVillageFilter.lowercase())
            val matchesGender = when (selectedGenderFilter) {
                "Male" -> g == "male"
                "Female" -> g == "female"
                else -> true
            }

            matchesSearch && matchesDate && matchesVillage && matchesGender
        }
    }

    val filteredConsultations = remember(allConsultations, searchQuery, selectedDateFilter) {
        allConsultations.filter { cs ->
            val q = searchQuery.lowercase().trim()
            val name = (cs["patientName"]?.toString() ?: "").lowercase()
            val cId = (cs["consultationId"]?.toString() ?: cs["_id"]?.toString() ?: "").lowercase()
            val doc = (cs["doctorName"]?.toString() ?: "").lowercase()

            val matchesSearch = q.isBlank() || name.contains(q) || cId.contains(q) || doc.contains(q)
            val matchesDate = isDateInFilter(cs["createdAt"]?.toString() ?: cs["consultationDate"]?.toString())

            matchesSearch && matchesDate
        }
    }

    val filteredVaccinations = remember(vaccinations, selectedDateFilter) {
        vaccinations.filter { isDateInFilter(it.createdAt) }
    }

    val filteredRiskPredictions = remember(riskHistory, selectedDateFilter) {
        riskHistory.filter { isDateInFilter(it.createdAt) }
    }

    // Dynamic 13 KPI Metrics Calculations matching Web App
    val totalPatients = filteredPatients.size
    val malePatients = filteredPatients.count { (it.gender ?: "").equals("Male", ignoreCase = true) }
    val femalePatients = filteredPatients.count { (it.gender ?: "").equals("Female", ignoreCase = true) }
    val malePercent = if (totalPatients > 0) (malePatients * 100 / totalPatients) else 0
    val femalePercent = if (totalPatients > 0) (femalePatients * 100 / totalPatients) else 0

    val pregnantWomenCount = filteredPatients.count { p ->
        val g = (p.gender ?: "").trim().lowercase()
        val isPreg = (p.isPregnant == true) || (p.category?.contains("Maternal", ignoreCase = true) == true)
        g == "female" && (p.pregnancyStatus?.equals("pregnant", ignoreCase = true) == true || isPreg)
    }
    val highRiskPregnanciesCount = filteredMaternal.count { it.isHighRisk() || (it.riskStatus ?: it.riskLevel ?: "").equals("High", ignoreCase = true) }
    val childRecordsCount = filteredChildren.size
    val malnourishedCount = filteredChildren.count { (it.nutritionStatus ?: "").let { s -> s.isNotBlank() && !s.equals("Normal", ignoreCase = true) && !s.equals("Good", ignoreCase = true) } }
    val vaxCompletedCount = filteredVaccinations.count { (it.status ?: "").equals("Completed", ignoreCase = true) }
    val vaxDueCount = filteredVaccinations.count { (it.status ?: "").equals("Pending", ignoreCase = true) || (it.status ?: "").equals("Due", ignoreCase = true) || (it.status ?: "").equals("Due Today", ignoreCase = true) }
    val vaxOverdueCount = filteredVaccinations.count { (it.status ?: "").equals("Overdue", ignoreCase = true) }
    val aiHighRiskCount = filteredRiskPredictions.count { it.getDisplayLevel().equals("High", ignoreCase = true) }
    val homeVisitsCount = homeVisits.size

    val curDateStr = remember { SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date()) }
    val todaysVisitsCount = homeVisits.count { (it.visitDate ?: "").startsWith(curDateStr) } + filteredPatients.count { (it.createdAt ?: "").startsWith(curDateStr) }
    val emergencyCasesCount = filteredConsultations.count { cs ->
        cs["emergency"] == true || cs["emergency"]?.toString() == "true" || cs["status"] == "Urgent"
    }

    // Dynamic Datasets for 9 Analytics Charts
    // 1. Patient Growth Trend (Line Chart)
    val patientGrowthData = remember(filteredPatients) {
        if (filteredPatients.isEmpty()) emptyList()
        else {
            val dateMap = mutableMapOf<String, Float>()
            val sorted = filteredPatients.sortedBy { it.createdAt ?: "" }
            sorted.forEach { p ->
                val d = if (!p.createdAt.isNullOrBlank()) p.createdAt.take(10) else "Recent"
                dateMap[d] = (dateMap[d] ?: 0f) + 1f
            }
            var cum = 0f
            dateMap.entries.map {
                cum += it.value
                ChartDataPoint(it.key.takeLast(5), cum, ReportsPrimary)
            }
        }
    }

    // 2. Monthly Registrations (Bar Chart)
    val monthlyRegistrationsData = remember(filteredPatients) {
        val months = listOf("Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec")
        val counts = months.associateWith { 0f }.toMutableMap()
        filteredPatients.forEach { p ->
            if (!p.createdAt.isNullOrBlank()) {
                try {
                    val date = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).parse(p.createdAt.take(10))
                    if (date != null) {
                        val m = SimpleDateFormat("MMM", Locale.US).format(date)
                        if (counts.containsKey(m)) counts[m] = (counts[m] ?: 0f) + 1f
                    }
                } catch (e: Exception) {}
            }
        }
        months.map { ChartDataPoint(it, counts[it] ?: 0f, Color(0xFF0D47A1)) }
    }

    // 3. Maternal Health Risk Distribution (Donut Chart)
    val maternalRiskData = remember(filteredMaternal) {
        val high = highRiskPregnanciesCount.toFloat()
        val normal = (filteredMaternal.size - highRiskPregnanciesCount).coerceAtLeast(0).toFloat()
        listOf(
            ChartDataPoint("High Risk", high, ColorHighRisk),
            ChartDataPoint("Normal", normal, ColorLowRisk)
        )
    }

    // 4. Child Nutrition Status (Bar Chart)
    val childNutritionData = remember(filteredChildren) {
        val normal = filteredChildren.count { it.nutritionStatus.isNullOrBlank() || it.nutritionStatus.equals("Normal", ignoreCase = true) || it.nutritionStatus.equals("Good", ignoreCase = true) }.toFloat()
        val moderate = filteredChildren.count { it.isMAM() || (it.nutritionStatus ?: "").equals("Moderate", ignoreCase = true) }.toFloat()
        val severe = filteredChildren.count { it.isSAM() || (it.nutritionStatus ?: "").equals("Severe", ignoreCase = true) }.toFloat()
        listOf(
            ChartDataPoint("Normal", normal, ColorLowRisk),
            ChartDataPoint("Moderate", moderate, ColorModerateRisk),
            ChartDataPoint("Severe", severe, ColorHighRisk)
        )
    }

    // 5. Village-wise Patient Distribution (Bar Chart)
    val villageDistributionData = remember(filteredPatients) {
        val vMap = mutableMapOf<String, Float>()
        filteredPatients.forEach { p ->
            val v = p.village ?: "Unassigned"
            vMap[v] = (vMap[v] ?: 0f) + 1f
        }
        vMap.entries.take(6).map { ChartDataPoint(it.key, it.value, ReportsPrimary) }
    }

    // 6. Gender Distribution (Pie Chart)
    val genderData = remember(malePatients, femalePatients) {
        listOf(
            ChartDataPoint("Male", malePatients.toFloat(), ColorMale),
            ChartDataPoint("Female", femalePatients.toFloat(), ColorFemale)
        )
    }

    // 7. Telemedicine Consultations (Bar Chart)
    val telemedicineData = remember(filteredConsultations) {
        val video = filteredConsultations.count { (it["consultationType"]?.toString() ?: "").contains("Video", ignoreCase = true) }.toFloat()
        val voice = filteredConsultations.count { (it["consultationType"]?.toString() ?: "").contains("Voice", ignoreCase = true) || (it["consultationType"]?.toString() ?: "").contains("Audio", ignoreCase = true) }.toFloat()
        val chat = filteredConsultations.count { (it["consultationType"]?.toString() ?: "").contains("Chat", ignoreCase = true) }.toFloat()
        val inPerson = filteredConsultations.count { (it["consultationType"]?.toString() ?: "").contains("In-Person", ignoreCase = true) }.toFloat()
        listOf(
            ChartDataPoint("Video Call", video, ColorPurple),
            ChartDataPoint("Voice Call", voice, ColorTeal),
            ChartDataPoint("Chat Support", chat, ColorModerateRisk),
            ChartDataPoint("In-Person", inPerson, ReportsPrimary)
        )
    }

    // 8. AI Risk Assessment Distribution (Donut Chart)
    val aiRiskData = remember(filteredPatients, aiHighRiskCount) {
        val high = aiHighRiskCount.toFloat()
        val moderate = filteredPatients.count { (it.riskLevel ?: "").equals("Moderate", ignoreCase = true) }.toFloat()
        val low = (filteredPatients.size - (high + moderate)).coerceAtLeast(0f)
        listOf(
            ChartDataPoint("High Risk", high, ColorHighRisk),
            ChartDataPoint("Moderate", moderate, ColorModerateRisk),
            ChartDataPoint("Low Risk", low, ColorLowRisk)
        )
    }

    // 9. Immunization Coverage (Bar Chart)
    val immunizationData = remember(vaxCompletedCount, vaxDueCount, vaxOverdueCount) {
        listOf(
            ChartDataPoint("Completed", vaxCompletedCount.toFloat(), ColorCompleted),
            ChartDataPoint("Pending", vaxDueCount.toFloat(), ColorPending),
            ChartDataPoint("Overdue", vaxOverdueCount.toFloat(), ColorOverdue)
        )
    }

    val isFilterActive = searchQuery.isNotBlank() || selectedDateFilter != "All Time" || selectedVillageFilter != "All Villages" || selectedGenderFilter != "All Genders"

    // Action Handlers
    fun handleGeneratePdf() {
        isGeneratingPdf = true
        val villageParam = if (selectedVillageFilter != "All Villages") selectedVillageFilter else null
        viewModel.downloadPdfReport(context, workerId = workerId.ifBlank { "all" }, village = villageParam) { success, file, errorMsg ->
            isGeneratingPdf = false
            if (success && file != null) {
                generatedPdfFile = file
                showPdfDialog = true
                Toast.makeText(context, "PDF Report generated & downloaded successfully!", Toast.LENGTH_SHORT).show()
            } else {
                Toast.makeText(context, errorMsg ?: "Unable to generate PDF report.", Toast.LENGTH_LONG).show()
            }
        }
    }

    fun handleExportExcel() {
        val villageParam = if (selectedVillageFilter != "All Villages") selectedVillageFilter else null
        viewModel.downloadExcelReport(context, workerId = workerId.ifBlank { "all" }, village = villageParam) { success, file, errorMsg ->
            if (success && file != null) {
                generatedCsvFile = file
                showExcelDialog = true
                Toast.makeText(context, "Excel Report generated & downloaded successfully!", Toast.LENGTH_SHORT).show()
            } else {
                Toast.makeText(context, errorMsg ?: "Unable to generate Excel report.", Toast.LENGTH_LONG).show()
            }
        }
    }

    fun handleExportCsv() {
        val villageParam = if (selectedVillageFilter != "All Villages") selectedVillageFilter else null
        viewModel.downloadCsvReport(context, workerId = workerId.ifBlank { "all" }, village = villageParam) { success, file, errorMsg ->
            if (success && file != null) {
                generatedCsvFile = file
                showExcelDialog = true
                Toast.makeText(context, "CSV Field Data generated & downloaded successfully!", Toast.LENGTH_SHORT).show()
            } else {
                Toast.makeText(context, errorMsg ?: "Unable to generate CSV report.", Toast.LENGTH_LONG).show()
            }
        }
    }

    fun handlePrintReport() {
        if (generatedPdfFile != null) {
            PdfExporter.printPdf(context, generatedPdfFile!!)
        } else {
            handleGeneratePdf()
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
                            text = if (isOnline) "Live analytics engine synchronized" else "Changes saved locally",
                            fontSize = 10.sp,
                            color = TextSecondary
                        )
                    }
                }
            }

            // Top Header Card matching Web App (ReportHeader.js)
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
                    // Navigation Row
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        OutlinedButton(
                            onClick = onBack,
                            shape = RoundedCornerShape(8.dp),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = ReportsPrimary),
                            border = BorderStroke(1.dp, ReportsPrimary.copy(alpha = 0.6f))
                        ) {
                            Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Dashboard", tint = ReportsPrimary, modifier = Modifier.size(14.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Dashboard", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = ReportsPrimary)
                        }

                        Surface(shape = RoundedCornerShape(6.dp), color = ReportsPrimary) {
                            Text(workerId.ifBlank { "ASH-1001" }, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color.White, modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp))
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    // Title Block
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Surface(
                            modifier = Modifier.size(48.dp),
                            shape = RoundedCornerShape(12.dp),
                            color = Color(0xFFE3F2FD)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Text("🏥", fontSize = 24.sp)
                            }
                        }
                        Spacer(modifier = Modifier.width(12.dp))
                        Column {
                            Text(
                                text = "Reports & Analytics",
                                fontSize = 20.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = ReportsBlue
                            )
                            Text(
                                text = "ASHA EHR Companion • Worker ID: ${workerId.ifBlank { "ASH-1001" }}",
                                fontSize = 11.sp,
                                color = TextSecondary
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    // Action Buttons Row (Refresh, Export PDF, Export Excel, Print Report)
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        item {
                            OutlinedButton(
                                onClick = {
                                    viewModel.fetchPatients(workerId)
                                    viewModel.fetchMaternalRecords(workerId)
                                    viewModel.fetchChildRecords(workerId)
                                    viewModel.fetchVaccinations(workerId)
                                    viewModel.fetchHomeVisits(workerId)
                                    viewModel.fetchRiskPredictions(workerId)
                                    viewModel.fetchAllConsultations(workerId)
                                    scope.launch {
                                        snackbarHostState.showSnackbar("Live MongoDB analytics refreshed successfully!")
                                    }
                                },
                                shape = RoundedCornerShape(8.dp),
                                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp),
                                border = BorderStroke(1.dp, ReportsPrimary)
                            ) {
                                Icon(Icons.Default.Refresh, contentDescription = null, tint = ReportsPrimary, modifier = Modifier.size(14.dp))
                                Spacer(modifier = Modifier.width(4.dp))
                                Text("Refresh", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = ReportsPrimary)
                            }
                        }

                        item {
                            Button(
                                onClick = { handleGeneratePdf() },
                                shape = RoundedCornerShape(8.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = PdfRed),
                                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp),
                                enabled = !isGeneratingPdf
                            ) {
                                if (isGeneratingPdf) {
                                    CircularProgressIndicator(modifier = Modifier.size(14.dp), color = Color.White)
                                } else {
                                    Icon(Icons.Default.PictureAsPdf, contentDescription = null, tint = Color.White, modifier = Modifier.size(14.dp))
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Text("Export PDF", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color.White)
                                }
                            }
                        }

                        item {
                            Button(
                                onClick = { handleExportExcel() },
                                shape = RoundedCornerShape(8.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = ExcelGreen),
                                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp)
                            ) {
                                Icon(Icons.Default.GridOn, contentDescription = null, tint = Color.White, modifier = Modifier.size(14.dp))
                                Spacer(modifier = Modifier.width(4.dp))
                                Text("Export Excel", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color.White)
                            }
                        }

                        item {
                            Button(
                                onClick = { handlePrintReport() },
                                shape = RoundedCornerShape(8.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = ReportsBlue),
                                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp)
                            ) {
                                Icon(Icons.Default.Print, contentDescription = null, tint = Color.White, modifier = Modifier.size(14.dp))
                                Spacer(modifier = Modifier.width(4.dp))
                                Text("Print Report", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color.White)
                            }
                        }
                    }
                }
            }

            // Filter & Search Dashboard Data Card matching Web App
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 16.dp),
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
                            Icon(Icons.Default.FilterList, contentDescription = null, tint = ReportsPrimary, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Filter & Search Dashboard Data", fontSize = 14.sp, fontWeight = FontWeight.ExtraBold, color = ReportsBlue)
                        }

                        if (isFilterActive) {
                            TextButton(
                                onClick = {
                                    searchQuery = ""
                                    selectedDateFilter = "All Time"
                                    selectedVillageFilter = "All Villages"
                                    selectedGenderFilter = "All Genders"
                                }
                            ) {
                                Text("Reset Filters", fontSize = 12.sp, color = AlertRed, fontWeight = FontWeight.Bold)
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    // Search input
                    OutlinedTextField(
                        value = searchQuery,
                        onValueChange = { searchQuery = it },
                        modifier = Modifier.fillMaxWidth(),
                        placeholder = { Text("Search by Name, Village, ID, Phone...", fontSize = 12.5.sp) },
                        leadingIcon = { Icon(Icons.Default.Search, contentDescription = "Search", tint = ReportsPrimary) },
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
                            focusedBorderColor = ReportsPrimary
                        ),
                        singleLine = true
                    )

                    Spacer(modifier = Modifier.height(10.dp))

                    // Filter Selectors Row (Date Filter, Village, Gender)
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        // Date Filter Chips
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text("Date:", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF475569))
                            Spacer(modifier = Modifier.width(6.dp))
                            LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                items(listOf("All Time", "Today", "Last 7 Days", "Last 30 Days", "This Month")) { opt ->
                                    FilterChip(
                                        selected = selectedDateFilter == opt,
                                        onClick = { selectedDateFilter = opt },
                                        label = { Text(opt, fontSize = 11.sp) }
                                    )
                                }
                            }
                        }

                        // Village Filter Chips
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text("Village:", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF475569))
                            Spacer(modifier = Modifier.width(6.dp))
                            LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                items(villagesList) { vil ->
                                    FilterChip(
                                        selected = selectedVillageFilter == vil,
                                        onClick = { selectedVillageFilter = vil },
                                        label = { Text(vil, fontSize = 11.sp) }
                                    )
                                }
                            }
                        }

                        // Gender Filter Chips
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text("Gender:", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF475569))
                            Spacer(modifier = Modifier.width(6.dp))
                            LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                items(listOf("All Genders", "Male", "Female", "Other")) { g ->
                                    FilterChip(
                                        selected = selectedGenderFilter == g,
                                        onClick = { selectedGenderFilter = g },
                                        label = { Text(g, fontSize = 11.sp) }
                                    )
                                }
                            }
                        }
                    }
                }
            }

            // 13 Master Analytics Indicators (Stat Cards)
            Text("13 Master Analytics Indicators", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold, color = ReportsBlue)
            Spacer(modifier = Modifier.height(8.dp))

            LazyRow(
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.padding(bottom = 16.dp)
            ) {
                item {
                    WebReportsStatCard(title = "Total Patients", count = totalPatients, subtitle = "Registered in MongoDB EHR", badge = "Population", accentColor = Color(0xFF1976D2), icon = Icons.Default.People)
                }
                item {
                    WebReportsStatCard(title = "Male Patients", count = malePatients, subtitle = "$malePercent% of Total Population", badge = "Gender", accentColor = Color(0xFF0288D1), icon = Icons.Default.Male)
                }
                item {
                    WebReportsStatCard(title = "Female Patients", count = femalePatients, subtitle = "$femalePercent% of Total Population", badge = "Gender", accentColor = Color(0xFFD81B60), icon = Icons.Default.Female)
                }
                item {
                    WebReportsStatCard(title = "Pregnant Women", count = pregnantWomenCount, subtitle = "Female Patients Marked Pregnant", badge = "Maternal", accentColor = Color(0xFF8E24AA), icon = Icons.Default.Favorite)
                }
                item {
                    WebReportsStatCard(title = "High Risk Pregnancies", count = highRiskPregnanciesCount, subtitle = "Urgent Obstetric Care", badge = "High Priority", accentColor = Color(0xFFD32F2F), icon = Icons.Default.Warning)
                }
                item {
                    WebReportsStatCard(title = "Child Records", count = childRecordsCount, subtitle = "Pediatric Health & Immunization", badge = "Pediatric", accentColor = Color(0xFF2E7D32), icon = Icons.Default.ChildCare)
                }
                item {
                    WebReportsStatCard(title = "Malnourished Children", count = malnourishedCount, subtitle = "SAM / MAM Nutrition Cases", badge = "Nutrition", accentColor = Color(0xFFEF6C00), icon = Icons.AutoMirrored.Filled.ShowChart)
                }
                item {
                    WebReportsStatCard(title = "Vaccinations Due", count = vaxDueCount, subtitle = "Pending / Overdue Immunizations", badge = "Immunization", accentColor = Color(0xFFF57F17), icon = Icons.Default.Schedule)
                }
                item {
                    WebReportsStatCard(title = "Vaccinations Completed", count = vaxCompletedCount, subtitle = "Administered Vaccines", badge = "Completed", accentColor = Color(0xFF388E3C), icon = Icons.Default.CheckCircle)
                }
                item {
                    WebReportsStatCard(title = "AI High Risk Patients", count = aiHighRiskCount, subtitle = "Predicted High Vulnerability", badge = "AI Prediction", accentColor = Color(0xFF7B1FA2), icon = Icons.Default.Shield)
                }
                item {
                    WebReportsStatCard(title = "Home Visits & Follow-up", count = homeVisitsCount, subtitle = "Logged Doorstep Visits", badge = "Home Visit", accentColor = Color(0xFF0097A7), icon = Icons.Default.HomeWork)
                }
                item {
                    WebReportsStatCard(title = "Today's Visits", count = todaysVisitsCount, subtitle = "Registrations & Consults Today", badge = "Live Daily", accentColor = Color(0xFF3F51B5), icon = Icons.Default.CalendarToday)
                }
                item {
                    WebReportsStatCard(title = "Emergency Cases", count = emergencyCasesCount, subtitle = "Flagged Emergency Priority", badge = "Emergency", accentColor = Color(0xFFC62828), icon = Icons.Default.Bolt)
                }
            }

            // ANALYTICS CHARTS SECTION (ALL 9 CHARTS MATCHING WEB)
            Text("Analytics & Visual Trends", fontSize = 14.sp, fontWeight = FontWeight.ExtraBold, color = ReportsBlue)
            Spacer(modifier = Modifier.height(10.dp))

            // Chart 1: Patient Growth Trend (LINE CHART)
            ChartCardContainer(
                title = "📈 1. Patient Growth Trend",
                subtitle = "Cumulative patient registrations over time",
                hasData = patientGrowthData.isNotEmpty(),
                emptyMessage = "No Patient Growth data available for selected filters"
            ) {
                LineAreaChart(data = patientGrowthData)
            }

            // Chart 2: Monthly Registrations (BAR CHART)
            ChartCardContainer(
                title = "📊 2. Monthly Registrations",
                subtitle = "New health registrations per month (Jan-Dec)",
                hasData = monthlyRegistrationsData.any { it.value > 0 },
                emptyMessage = "No Monthly Registrations data available for selected filters"
            ) {
                BarChart(data = monthlyRegistrationsData)
            }

            // Chart 3: Maternal Health Risk Distribution (DONUT CHART)
            ChartCardContainer(
                title = "🤰 3. Maternal Health Risk Distribution",
                subtitle = "High Risk vs Normal ANC Pregnancies",
                hasData = maternalRiskData.any { it.value > 0 },
                emptyMessage = "No Maternal Health Risk data available for selected filters"
            ) {
                PieDonutChart(data = maternalRiskData, isDonut = true)
            }

            // Chart 4: Child Nutrition Status (BAR CHART)
            ChartCardContainer(
                title = "👶 4. Child Nutrition Status",
                subtitle = "SAM, MAM, and Normal nutrition categories",
                hasData = childNutritionData.any { it.value > 0 },
                emptyMessage = "No Child Nutrition data available for selected filters"
            ) {
                BarChart(data = childNutritionData)
            }

            // Chart 5: Village-wise Patient Distribution (BAR CHART)
            ChartCardContainer(
                title = "🏘️ 5. Village-wise Patient Distribution",
                subtitle = "Patient volume breakdown across villages",
                hasData = villageDistributionData.any { it.value > 0 },
                emptyMessage = "No Village Distribution data available for selected filters"
            ) {
                BarChart(data = villageDistributionData)
            }

            // Chart 6: Gender Distribution (PIE CHART)
            ChartCardContainer(
                title = "🚻 6. Gender Distribution",
                subtitle = "Male vs Female ratio in EHR system",
                hasData = genderData.any { it.value > 0 },
                emptyMessage = "No Gender Ratio data available for selected filters"
            ) {
                PieDonutChart(data = genderData, isDonut = false)
            }

            // Chart 7: Telemedicine Consultations (BAR CHART)
            ChartCardContainer(
                title = "📹 7. Telemedicine Consultations",
                subtitle = "Consultation volume by modality",
                hasData = telemedicineData.any { it.value > 0 },
                emptyMessage = "No Telemedicine data available for selected filters"
            ) {
                BarChart(data = telemedicineData)
            }

            // Chart 8: AI Risk Assessment (DONUT CHART)
            ChartCardContainer(
                title = "🤖 8. AI Risk Assessment",
                subtitle = "AI predicted health risk levels",
                hasData = aiRiskData.any { it.value > 0 },
                emptyMessage = "No AI Risk data available for selected filters"
            ) {
                PieDonutChart(data = aiRiskData, isDonut = true)
            }

            // Chart 9: Immunization Coverage (BAR CHART)
            ChartCardContainer(
                title = "💉 9. Immunization Coverage",
                subtitle = "Completed vs Pending vaccines",
                hasData = immunizationData.any { it.value > 0 },
                emptyMessage = "No Immunization data available for selected filters"
            ) {
                BarChart(data = immunizationData)
            }

            // REPORT TABS & DETAILED RECORDS SECTION
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 16.dp),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                elevation = CardDefaults.cardElevation(defaultElevation = 3.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    // Report Category Tabs
                    Text("Report Data Category", fontSize = 14.sp, fontWeight = FontWeight.ExtraBold, color = ReportsBlue)
                    Spacer(modifier = Modifier.height(8.dp))

                    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(listOf("Recent Patients", "Teleconsultations", "Maternal Records", "Child Records")) { tab ->
                            FilterChip(
                                selected = selectedTab == tab,
                                onClick = { selectedTab = tab },
                                label = { Text(tab, fontWeight = FontWeight.Bold, fontSize = 12.sp) }
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    // Active Tab Data Content with Mobile Card Layout (Fixes Text Overlapping Bug)
                    when (selectedTab) {
                        "Recent Patients" -> {
                            Text("Recent Patients (${filteredPatients.size})", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = ReportsBlue)
                            Spacer(modifier = Modifier.height(10.dp))
                            if (filteredPatients.isEmpty()) {
                                EmptyRecordsView()
                            } else {
                                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                                    filteredPatients.take(20).forEach { patient ->
                                        PatientRecordCard(patient = patient)
                                    }
                                }
                            }
                        }
                        "Maternal Records" -> {
                            Text("Maternal Health Cohort (${filteredMaternal.size})", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = ReportsBlue)
                            Spacer(modifier = Modifier.height(10.dp))
                            if (filteredMaternal.isEmpty()) {
                                EmptyRecordsView()
                            } else {
                                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                                    filteredMaternal.take(20).forEach { record ->
                                        MaternalRecordCard(record = record)
                                    }
                                }
                            }
                        }
                        "Child Records" -> {
                            Text("Child Health Cohort (${filteredChildren.size})", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = ReportsBlue)
                            Spacer(modifier = Modifier.height(10.dp))
                            if (filteredChildren.isEmpty()) {
                                EmptyRecordsView()
                            } else {
                                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                                    filteredChildren.take(20).forEach { child ->
                                        ChildRecordCard(record = child)
                                    }
                                }
                            }
                        }
                        "Teleconsultations" -> {
                            Text("Telemedicine Consultations (${filteredConsultations.size})", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = ReportsBlue)
                            Spacer(modifier = Modifier.height(10.dp))
                            if (filteredConsultations.isEmpty()) {
                                EmptyRecordsView()
                            } else {
                                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                                    filteredConsultations.take(20).forEach { cs ->
                                        TeleconsultCard(cs = cs)
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    // PDF Success Dialog
    if (showPdfDialog && generatedPdfFile != null) {
        val f = generatedPdfFile!!
        AlertDialog(
            onDismissRequest = { showPdfDialog = false },
            icon = { Icon(Icons.Default.PictureAsPdf, contentDescription = null, tint = PdfRed, modifier = Modifier.size(36.dp)) },
            title = { Text("PDF Generated Successfully!", fontSize = 16.sp, fontWeight = FontWeight.Bold) },
            text = { Text("Report file size: ${f.length() / 1024} KB. Real data fetched from MongoDB Atlas.", fontSize = 13.sp) },
            confirmButton = {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(onClick = {
                        showPdfDialog = false
                        com.example.ashaehrcompanion.util.ReportFileHelper.openFile(context, f, "application/pdf")
                    }) {
                        Text("Open PDF")
                    }
                    Button(onClick = {
                        showPdfDialog = false
                        com.example.ashaehrcompanion.util.ReportFileHelper.saveToDownloads(context, f, f.name, "application/pdf")
                    }) {
                        Text("Save to Downloads")
                    }
                }
            },
            dismissButton = {
                OutlinedButton(onClick = {
                    showPdfDialog = false
                    com.example.ashaehrcompanion.util.ReportFileHelper.shareFile(context, f, "application/pdf")
                }) {
                    Text("Share PDF")
                }
            }
        )
    }

    // Excel / CSV Success Dialog
    if (showExcelDialog && generatedCsvFile != null) {
        val f = generatedCsvFile!!
        val isExcel = f.name.endsWith(".xlsx")
        val mime = if (isExcel) "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" else "text/csv"
        AlertDialog(
            onDismissRequest = { showExcelDialog = false },
            icon = { Icon(Icons.Default.GridOn, contentDescription = null, tint = ExcelGreen, modifier = Modifier.size(36.dp)) },
            title = { Text(if (isExcel) "Excel Workbook Generated!" else "CSV Data Register Exported!", fontSize = 16.sp, fontWeight = FontWeight.Bold) },
            text = { Text("Report file size: ${f.length() / 1024} KB. Real data fetched from MongoDB Atlas.", fontSize = 13.sp) },
            confirmButton = {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(onClick = {
                        showExcelDialog = false
                        com.example.ashaehrcompanion.util.ReportFileHelper.openFile(context, f, mime)
                    }) {
                        Text("Open File")
                    }
                    Button(onClick = {
                        showExcelDialog = false
                        com.example.ashaehrcompanion.util.ReportFileHelper.saveToDownloads(context, f, f.name, mime)
                    }) {
                        Text("Save to Downloads")
                    }
                }
            },
            dismissButton = {
                OutlinedButton(onClick = {
                    showExcelDialog = false
                    com.example.ashaehrcompanion.util.ReportFileHelper.shareFile(context, f, mime)
                }) {
                    Text("Share File")
                }
            }
        )
    }
}

// Mobile Responsive Card Composables preventing long ID text wrapping bugs
@Composable
fun PatientRecordCard(patient: Patient) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(10.dp),
        colors = CardDefaults.cardColors(containerColor = Color(0xFFF8FAFC)),
        border = BorderStroke(1.dp, Color(0xFFE2E8F0))
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                // Patient ID with safe text wrapping
                Text(
                    text = "ID: ${patient.patientId ?: patient.id ?: "PAT-UNKNOWN"}",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = DeepPurple,
                    modifier = Modifier.weight(1f),
                    overflow = TextOverflow.Ellipsis
                )
                Surface(
                    shape = RoundedCornerShape(4.dp),
                    color = Color(0xFFE8F5E9)
                ) {
                    Text(
                        text = patient.category ?: "Active Patient",
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        color = ColorLowRisk,
                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.height(4.dp))

            // Patient Name safely wrapped
            Text(
                text = patient.getDisplayName(),
                fontSize = 14.sp,
                fontWeight = FontWeight.Bold,
                color = ReportsBlue
            )

            Spacer(modifier = Modifier.height(4.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = "${patient.age} Yrs • ${patient.gender ?: "Female"} • ${patient.village ?: "Sakibanda"}",
                    fontSize = 11.sp,
                    color = TextSecondary
                )
                Text(
                    text = patient.getDisplayPhone(),
                    fontSize = 11.sp,
                    color = TextSecondary
                )
            }

            Spacer(modifier = Modifier.height(4.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = "Risk: ${patient.riskLevel ?: "Low Risk"} • Vaccine: ${patient.vaccinationStatus ?: "Pending"}",
                    fontSize = 11.sp,
                    color = TextSecondary
                )
                Text(
                    text = "Reg: ${if (!patient.createdAt.isNullOrBlank()) patient.createdAt.take(10) else "Recent"}",
                    fontSize = 11.sp,
                    color = TextSecondary
                )
            }
        }
    }
}

@Composable
fun MaternalRecordCard(record: MaternalRecord) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(10.dp),
        colors = CardDefaults.cardColors(containerColor = Color(0xFFFDF4FF)),
        border = BorderStroke(1.dp, Color(0xFFF5D0FE))
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "MAT-ID: ${record.maternalId ?: record.patientId ?: record.id ?: "MAT"}",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = Color(0xFF8E24AA),
                    modifier = Modifier.weight(1f),
                    overflow = TextOverflow.Ellipsis
                )
                Surface(
                    shape = RoundedCornerShape(4.dp),
                    color = if (record.isHighRisk()) Color(0xFFFFEBEE) else Color(0xFFE8F5E9)
                ) {
                    Text(
                        text = if (record.isHighRisk()) "HIGH RISK" else "Normal ANC",
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        color = if (record.isHighRisk()) ColorHighRisk else ColorLowRisk,
                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                    )
                }
            }
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = record.motherName ?: record.name ?: "Mother",
                fontSize = 14.sp,
                fontWeight = FontWeight.Bold,
                color = ReportsBlue
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = "EDD: ${record.edd ?: "N/A"} • Village: ${record.village ?: "Sakibanda"}",
                fontSize = 11.sp,
                color = TextSecondary
            )
        }
    }
}

@Composable
fun ChildRecordCard(record: ChildRecord) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(10.dp),
        colors = CardDefaults.cardColors(containerColor = Color(0xFFF0FDF4)),
        border = BorderStroke(1.dp, Color(0xFFBBF7D0))
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "PED-ID: ${record.childId ?: record.patientId ?: record.id ?: "PED"}",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = Color(0xFF15803D),
                    modifier = Modifier.weight(1f),
                    overflow = TextOverflow.Ellipsis
                )
                Surface(
                    shape = RoundedCornerShape(4.dp),
                    color = if (record.isSAM() || record.isMAM()) Color(0xFFFFF7ED) else Color(0xFFE8F5E9)
                ) {
                    Text(
                        text = record.nutritionStatus ?: "Normal",
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        color = if (record.isSAM()) ColorHighRisk else if (record.isMAM()) ColorModerateRisk else ColorLowRisk,
                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                    )
                }
            }
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = record.childName ?: record.name ?: "Child",
                fontSize = 14.sp,
                fontWeight = FontWeight.Bold,
                color = ReportsBlue
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = "Mother: ${record.motherName ?: "N/A"} • Village: ${record.village ?: "Sakibanda"}",
                fontSize = 11.sp,
                color = TextSecondary
            )
        }
    }
}

@Composable
fun TeleconsultCard(cs: Map<String, Any>) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(10.dp),
        colors = CardDefaults.cardColors(containerColor = Color(0xFFFAF5FF)),
        border = BorderStroke(1.dp, Color(0xFFE9D5FF))
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "CONS-ID: ${cs["consultationId"] ?: cs["_id"] ?: "CONS"}",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = ColorPurple,
                    modifier = Modifier.weight(1f),
                    overflow = TextOverflow.Ellipsis
                )
                Surface(
                    shape = RoundedCornerShape(4.dp),
                    color = Color(0xFFF3E5F5)
                ) {
                    Text(
                        text = cs["consultationType"]?.toString() ?: "In-Person",
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        color = ColorPurple,
                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                    )
                }
            }
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = cs["patientName"]?.toString() ?: "Patient Consultation",
                fontSize = 14.sp,
                fontWeight = FontWeight.Bold,
                color = ReportsBlue
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = "Doctor: ${cs["doctorName"] ?: cs["doctor"] ?: "Dr. Specialist"} • Status: ${cs["status"] ?: "Completed"}",
                fontSize = 11.sp,
                color = TextSecondary
            )
        }
    }
}

@Composable
fun EmptyRecordsView() {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 24.dp),
        contentAlignment = Alignment.Center
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Icon(Icons.Default.Inbox, contentDescription = null, tint = Color(0xFF94A3B8), modifier = Modifier.size(32.dp))
            Spacer(modifier = Modifier.height(6.dp))
            Text("No records available for selected filters", fontSize = 12.sp, color = TextSecondary)
        }
    }
}

@Composable
fun WebReportsStatCard(
    title: String,
    count: Int,
    subtitle: String,
    badge: String,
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
                Surface(
                    modifier = Modifier.size(28.dp),
                    shape = RoundedCornerShape(6.dp),
                    color = accentColor.copy(alpha = 0.12f)
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(icon, contentDescription = null, tint = accentColor, modifier = Modifier.size(14.dp))
                    }
                }

                Surface(shape = RoundedCornerShape(4.dp), color = accentColor.copy(alpha = 0.12f)) {
                    Text(badge, fontSize = 9.5.sp, fontWeight = FontWeight.ExtraBold, color = accentColor, modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp))
                }
            }

            Column {
                Text(text = "$count", fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF0F172A))
                Text(text = title, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = TextPrimary, maxLines = 1)
                Text(text = subtitle, fontSize = 9.5.sp, color = TextSecondary, maxLines = 1)
            }
        }
    }
}
