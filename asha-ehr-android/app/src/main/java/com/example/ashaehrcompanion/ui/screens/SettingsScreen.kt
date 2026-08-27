package com.example.ashaehrcompanion.ui.screens

import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.widget.Toast
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.*
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.Help
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.example.ashaehrcompanion.data.api.ApiConfig
import com.example.ashaehrcompanion.ui.theme.*
import com.example.ashaehrcompanion.util.ImageUtils
import com.example.ashaehrcompanion.viewmodel.AshaViewModel
import kotlinx.coroutines.launch
import java.io.File

val SettingsBlue = Color(0xFF0D47A1)
val SettingsPrimary = Color(0xFF1976D2)
val SettingsGreen = Color(0xFF2E7D32)
val SettingsRed = Color(0xFFD32F2F)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SettingsScreen(
    viewModel: AshaViewModel,
    onBack: () -> Unit,
    onNavigate: (String) -> Unit,
    onLogout: () -> Unit
) {
    val context = LocalContext.current
    val workerId by viewModel.workerId.collectAsState()
    val workerName by viewModel.workerName.collectAsState()
    val isOnline by viewModel.isOnline.collectAsState()

    val profilePhotoPath by viewModel.profilePhotoPath.collectAsState()
    val profilePhotoUrl by viewModel.profilePhotoUrl.collectAsState()
    val profilePhotoSyncState by viewModel.profilePhotoSyncState.collectAsState()

    var activeTab by remember { mutableStateOf("all") } // "all", "profile", "security", "help"

    var emailInput by remember { mutableStateOf("thrishar37@gmail.com") }
    var phoneInput by remember { mutableStateOf("+91-9573852826") }
    var villageInput by remember { mutableStateOf("Sakibanda") }
    var districtInput by remember { mutableStateOf("Ananthapuramu") }
    var phcInput by remember { mutableStateOf("Kalyandurg PHC") }

    var showEditProfileDialog by remember { mutableStateOf(false) }
    var showChangePassDialog by remember { mutableStateOf(false) }
    var showLogoutDialog by remember { mutableStateOf(false) }

    var showPhotoOptionsDialog by remember { mutableStateOf(false) }
    var showRemoveConfirmDialog by remember { mutableStateOf(false) }
    var pendingPhotoBitmap by remember { mutableStateOf<Bitmap?>(null) }
    var showPreviewDialog by remember { mutableStateOf(false) }

    val packageManager = context.packageManager
    val hasCamera = remember {
        packageManager.hasSystemFeature(PackageManager.FEATURE_CAMERA_ANY) ||
                packageManager.hasSystemFeature(PackageManager.FEATURE_CAMERA)
    }

    val cameraLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.TakePicturePreview()
    ) { bitmap ->
        if (bitmap != null) {
            pendingPhotoBitmap = bitmap
            showPreviewDialog = true
        } else {
            Toast.makeText(context, "No photo captured", Toast.LENGTH_SHORT).show()
        }
    }

    val cameraPermissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission()
    ) { isGranted ->
        if (isGranted) {
            cameraLauncher.launch(null)
        } else {
            Toast.makeText(context, "Camera permission is required to take a photo", Toast.LENGTH_SHORT).show()
        }
    }

    val galleryLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia()
    ) { uri ->
        if (uri != null) {
            val bitmap = ImageUtils.uriToBitmap(context, uri)
            if (bitmap != null) {
                pendingPhotoBitmap = bitmap
                showPreviewDialog = true
            } else {
                Toast.makeText(context, "Unable to load selected photo", Toast.LENGTH_SHORT).show()
            }
        }
    }

    val snackbarHostState = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()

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
            // Top Status Pill Banner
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
                            .background(if (isOnline) SettingsGreen else SettingsRed)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Column {
                        Text(
                            text = if (isOnline) "● Online + Sub-Center" else "● Offline",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold,
                            color = if (isOnline) SettingsGreen else SettingsRed
                        )
                        Text(
                            text = if (isOnline) "Live profile sync active with MongoDB" else "Changes saved locally",
                            fontSize = 10.sp,
                            color = TextSecondary
                        )
                    }
                }
            }

            // Top Header Card matching Web App (SettingsHeader.js)
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 16.dp),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                elevation = CardDefaults.cardElevation(defaultElevation = 3.dp),
                border = BorderStroke(1.dp, Color(0xFFE3F2FD))
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    // Title Block with Profile Image Avatar
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        WorkerProfileAvatar(
                            profilePhotoPath = profilePhotoPath,
                            profilePhotoUrl = profilePhotoUrl,
                            workerName = workerName,
                            size = 56.dp
                        )

                        Spacer(modifier = Modifier.width(14.dp))

                        Column {
                            Text(
                                text = "System Settings & Profile",
                                fontSize = 20.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = SettingsBlue
                            )
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = "ASHA EHR Companion • Worker: $workerName • ID: $workerId",
                                fontSize = 12.sp,
                                color = TextSecondary
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(16.dp))

                    // Navigation Tabs Bar (Overview & All Settings, Profile & Account, Security & Sessions, Help & System Info)
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        item {
                            WebSettingsTabChip(
                                label = "Overview & All Settings",
                                icon = Icons.Default.Settings,
                                isSelected = activeTab == "all",
                                onClick = { activeTab = "all" }
                            )
                        }
                        item {
                            WebSettingsTabChip(
                                label = "Profile & Account",
                                icon = Icons.Default.Person,
                                isSelected = activeTab == "profile",
                                onClick = { activeTab = "profile" }
                            )
                        }
                        item {
                            WebSettingsTabChip(
                                label = "Security & Sessions",
                                icon = Icons.Default.Shield,
                                isSelected = activeTab == "security",
                                onClick = { activeTab = "security" }
                            )
                        }
                        item {
                            WebSettingsTabChip(
                                label = "Help & System Info",
                                icon = Icons.AutoMirrored.Filled.Help,
                                isSelected = activeTab == "help",
                                onClick = { activeTab = "help" }
                            )
                        }
                    }
                }
            }

            // Section 1: ASHA Worker Profile Card matching Web App (ProfileSection.js)
            if (activeTab == "all" || activeTab == "profile") {
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(bottom = 16.dp),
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
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(Icons.Default.Person, contentDescription = null, tint = SettingsPrimary, modifier = Modifier.size(18.dp))
                                Spacer(modifier = Modifier.width(8.dp))
                                Text("1. ASHA Worker Profile", fontSize = 16.sp, fontWeight = FontWeight.ExtraBold, color = SettingsBlue)
                            }

                            Button(
                                onClick = { showEditProfileDialog = true },
                                shape = RoundedCornerShape(8.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = SettingsPrimary),
                                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp)
                            ) {
                                Icon(Icons.Default.Edit, contentDescription = null, tint = Color.White, modifier = Modifier.size(14.dp))
                                Spacer(modifier = Modifier.width(4.dp))
                                Text("Edit Profile", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color.White)
                            }
                        }

                        Spacer(modifier = Modifier.height(16.dp))

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.Top
                        ) {
                            // Avatar Box
                            Column(
                                horizontalAlignment = Alignment.CenterHorizontally,
                                modifier = Modifier.padding(end = 16.dp)
                            ) {
                                WorkerProfileAvatar(
                                    profilePhotoPath = profilePhotoPath,
                                    profilePhotoUrl = profilePhotoUrl,
                                    workerName = workerName,
                                    size = 84.dp,
                                    showEditOverlay = true,
                                    onEditClick = { showPhotoOptionsDialog = true }
                                )
                                Spacer(modifier = Modifier.height(8.dp))
                                Text(workerName, fontSize = 15.sp, fontWeight = FontWeight.ExtraBold, color = SettingsBlue)
                                Spacer(modifier = Modifier.height(2.dp))
                                Surface(shape = RoundedCornerShape(12.dp), color = Color(0xFFE8F5E9)) {
                                    Text("ASHA HEALTH WORKER", fontSize = 9.sp, fontWeight = FontWeight.ExtraBold, color = SettingsGreen, modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp))
                                }

                                // Photo Status Badge
                                when (profilePhotoSyncState) {
                                    "SYNCHRONIZED" -> {
                                        Spacer(modifier = Modifier.height(6.dp))
                                        Surface(shape = RoundedCornerShape(10.dp), color = Color(0xFFE8F5E9)) {
                                            Text(
                                                "Profile photo synchronized",
                                                fontSize = 9.sp,
                                                fontWeight = FontWeight.Bold,
                                                color = SettingsGreen,
                                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                                            )
                                        }
                                    }
                                    "PENDING_SYNC" -> {
                                        Spacer(modifier = Modifier.height(6.dp))
                                        Surface(shape = RoundedCornerShape(10.dp), color = Color(0xFFFFF3E0)) {
                                            Text(
                                                "Photo waiting for Sync Now.",
                                                fontSize = 9.sp,
                                                fontWeight = FontWeight.Bold,
                                                color = Color(0xFFE65100),
                                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                                            )
                                        }
                                    }
                                    "SAVED_LOCALLY", "SYNC_FAILED" -> {
                                        Spacer(modifier = Modifier.height(6.dp))
                                        Surface(shape = RoundedCornerShape(10.dp), color = Color(0xFFFFF3E0)) {
                                            Text(
                                                "Photo saved on device.\nWaiting to synchronize.",
                                                fontSize = 9.sp,
                                                fontWeight = FontWeight.Bold,
                                                color = Color(0xFFE65100),
                                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                                            )
                                        }
                                    }
                                }
                            }

                            // Details Grid Box
                            Surface(
                                modifier = Modifier.weight(1f),
                                shape = RoundedCornerShape(12.dp),
                                color = Color(0xFFFAFAFA),
                                border = BorderStroke(1.dp, Color(0xFFECEFF1))
                            ) {
                                Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                                    WebProfileDetailRow(label = "Employee ID / Worker ID", value = workerId, icon = Icons.Default.Badge)
                                    WebProfileDetailRow(label = "Email Address", value = emailInput, icon = Icons.Default.Email)
                                    WebProfileDetailRow(label = "Mobile Phone Number", value = phoneInput, icon = Icons.Default.Phone)
                                    WebProfileDetailRow(label = "Sub-Center / Village", value = villageInput, icon = Icons.Default.LocationOn)
                                    WebProfileDetailRow(label = "District / Block", value = districtInput, icon = Icons.Default.Map)
                                    WebProfileDetailRow(label = "Health Jurisdiction (PHC)", value = phcInput, icon = Icons.Default.LocalHospital)
                                }
                            }
                        }
                    }
                }
            }

            // Section 2: Account Security & Contact Settings Card matching Web App (AccountSection.js)
            if (activeTab == "all" || activeTab == "profile") {
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(bottom = 16.dp),
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Default.Lock, contentDescription = null, tint = SettingsPrimary, modifier = Modifier.size(18.dp))
                            Spacer(modifier = Modifier.width(8.dp))
                            Text("2. Account Security & Contact Settings", fontSize = 16.sp, fontWeight = FontWeight.ExtraBold, color = SettingsBlue)
                        }

                        Spacer(modifier = Modifier.height(14.dp))

                        // Password Change Banner Box
                        Surface(
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(10.dp),
                            color = Color(0xFFE3F2FD),
                            border = BorderStroke(1.dp, Color(0xFF90CAF9))
                        ) {
                            Row(
                                modifier = Modifier.padding(14.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text("Account Access Password", fontSize = 14.sp, fontWeight = FontWeight.ExtraBold, color = SettingsBlue)
                                    Text("Ensure your ASHA login credentials are secure. Change password regularly.", fontSize = 11.sp, color = TextSecondary)
                                }

                                Spacer(modifier = Modifier.width(8.dp))

                                Button(
                                    onClick = { showChangePassDialog = true },
                                    shape = RoundedCornerShape(8.dp),
                                    colors = ButtonDefaults.buttonColors(containerColor = SettingsBlue),
                                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp)
                                ) {
                                    Icon(Icons.Default.Lock, contentDescription = null, tint = Color.White, modifier = Modifier.size(14.dp))
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Text("Change Password", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color.White)
                                }
                            }
                        }

                        Spacer(modifier = Modifier.height(14.dp))

                        // Contact Information Form Box
                        Surface(
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(10.dp),
                            color = Color(0xFFFAFAFA),
                            border = BorderStroke(1.dp, Color(0xFFECEFF1))
                        ) {
                            Column(modifier = Modifier.padding(14.dp)) {
                                Text("Update Account Contact Information", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold, color = SettingsBlue)
                                Spacer(modifier = Modifier.height(10.dp))

                                OutlinedTextField(
                                    value = emailInput,
                                    onValueChange = { emailInput = it },
                                    label = { Text("Account Email Address") },
                                    modifier = Modifier.fillMaxWidth(),
                                    singleLine = true
                                )

                                Spacer(modifier = Modifier.height(8.dp))

                                OutlinedTextField(
                                    value = phoneInput,
                                    onValueChange = { phoneInput = it },
                                    label = { Text("Registered Mobile Number") },
                                    modifier = Modifier.fillMaxWidth(),
                                    singleLine = true
                                )

                                Spacer(modifier = Modifier.height(12.dp))

                                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                                    Button(
                                        onClick = {
                                            scope.launch {
                                                snackbarHostState.showSnackbar("Account contact details saved successfully!")
                                            }
                                        },
                                        shape = RoundedCornerShape(8.dp),
                                        colors = ButtonDefaults.buttonColors(containerColor = SettingsPrimary)
                                    ) {
                                        Icon(Icons.Default.Save, contentDescription = null, tint = Color.White, modifier = Modifier.size(14.dp))
                                        Spacer(modifier = Modifier.width(4.dp))
                                        Text("Save Account Changes", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color.White)
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // Section 3: Security & JWT Session Information Card matching Web App (SecuritySection.js)
            if (activeTab == "all" || activeTab == "security") {
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(bottom = 16.dp),
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Default.Shield, contentDescription = null, tint = SettingsPrimary, modifier = Modifier.size(18.dp))
                            Spacer(modifier = Modifier.width(8.dp))
                            Text("3. Security & JWT Session Information", fontSize = 16.sp, fontWeight = FontWeight.ExtraBold, color = SettingsBlue)
                        }

                        Spacer(modifier = Modifier.height(14.dp))

                        // Active Session Box
                        Surface(
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(10.dp),
                            color = Color(0xFFFAFAFA),
                            border = BorderStroke(1.dp, Color(0xFFECEFF1))
                        ) {
                            Column(modifier = Modifier.padding(14.dp)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        Icon(Icons.Default.PhoneAndroid, contentDescription = null, tint = SettingsPrimary, modifier = Modifier.size(16.dp))
                                        Spacer(modifier = Modifier.width(6.dp))
                                        Text("Android Mobile Station", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = SettingsBlue)
                                    }

                                    Surface(shape = RoundedCornerShape(10.dp), color = Color(0xFFE8F5E9)) {
                                        Row(modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp), verticalAlignment = Alignment.CenterVertically) {
                                            Icon(Icons.Default.CheckCircle, contentDescription = null, tint = SettingsGreen, modifier = Modifier.size(10.dp))
                                            Spacer(modifier = Modifier.width(4.dp))
                                            Text("Active Now", fontSize = 10.sp, fontWeight = FontWeight.ExtraBold, color = SettingsGreen)
                                        }
                                    }
                                }

                                Spacer(modifier = Modifier.height(4.dp))
                                Text("Worker ID: $workerId • Logged in: Active Session", fontSize = 11.sp, color = TextSecondary)
                                Text("Current Session Expiry: 24 Hours from Login", fontSize = 11.sp, fontWeight = FontWeight.SemiBold, color = SettingsBlue)
                            }
                        }

                        Spacer(modifier = Modifier.height(12.dp))

                        // JWT Token Box
                        Surface(
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(10.dp),
                            color = Color(0xFFFAFAFA),
                            border = BorderStroke(1.dp, Color(0xFFECEFF1))
                        ) {
                            Column(modifier = Modifier.padding(14.dp)) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Icon(Icons.Default.VpnKey, contentDescription = null, tint = SettingsPrimary, modifier = Modifier.size(16.dp))
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text("JWT Session Security Token", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = SettingsBlue)
                                }

                                Spacer(modifier = Modifier.height(6.dp))
                                Text("Bearer Token (HS256 Encrypted):", fontSize = 10.5.sp, color = TextSecondary)

                                Surface(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(vertical = 4.dp),
                                    shape = RoundedCornerShape(6.dp),
                                    color = Color(0xFFE3F2FD)
                                ) {
                                    Text(
                                        text = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...FhZv7d6U",
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = SettingsBlue,
                                        modifier = Modifier.padding(8.dp)
                                    )
                                }

                                Text("Token Expiry: 24 Hours UTC • Scope: Healthcare Portal", fontSize = 10.5.sp, fontWeight = FontWeight.Bold, color = SettingsGreen)
                            }
                        }

                        Spacer(modifier = Modifier.height(14.dp))

                        // Actions Row
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End, verticalAlignment = Alignment.CenterVertically) {
                            OutlinedButton(
                                onClick = { showChangePassDialog = true },
                                shape = RoundedCornerShape(8.dp),
                                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                                border = BorderStroke(1.dp, Color(0xFFCFD8DC))
                            ) {
                                Icon(Icons.Default.Lock, contentDescription = null, tint = TextPrimary, modifier = Modifier.size(14.dp))
                                Spacer(modifier = Modifier.width(4.dp))
                                Text("Change Password", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                            }

                            Spacer(modifier = Modifier.width(8.dp))

                            Button(
                                onClick = { showLogoutDialog = true },
                                shape = RoundedCornerShape(8.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = SettingsRed),
                                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp)
                            ) {
                                Icon(Icons.AutoMirrored.Filled.Logout, contentDescription = null, tint = Color.White, modifier = Modifier.size(14.dp))
                                Spacer(modifier = Modifier.width(4.dp))
                                Text("Terminate Session & Logout", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color.White)
                            }
                        }
                    }
                }
            }

            // Section 4: Help, Support & System Architecture Card matching Web App (HelpSupportSection.js)
            if (activeTab == "all" || activeTab == "help") {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(14.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.AutoMirrored.Filled.Help, contentDescription = null, tint = SettingsPrimary, modifier = Modifier.size(18.dp))
                            Spacer(modifier = Modifier.width(8.dp))
                            Text("4. Help, Support & System Architecture", fontSize = 16.sp, fontWeight = FontWeight.ExtraBold, color = SettingsBlue)
                        }

                        Spacer(modifier = Modifier.height(14.dp))

                        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            // About Platform Box
                            Surface(
                                modifier = Modifier.fillMaxWidth(),
                                shape = RoundedCornerShape(10.dp),
                                color = Color(0xFFFAFAFA),
                                border = BorderStroke(1.dp, Color(0xFFECEFF1))
                            ) {
                                Column(modifier = Modifier.padding(12.dp)) {
                                    Text("About Platform", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = SettingsBlue)
                                    Spacer(modifier = Modifier.height(4.dp))
                                    Text(
                                        text = "ASHA EHR Companion is an Electronic Health Record system specifically architected for Accredited Social Health Activists operating in rural healthcare sectors.",
                                        fontSize = 11.5.sp,
                                        color = TextSecondary
                                    )
                                    Spacer(modifier = Modifier.height(6.dp))
                                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        Surface(shape = RoundedCornerShape(6.dp), color = Color(0xFFE3F2FD)) {
                                            Text("National Health Mission", fontSize = 9.5.sp, fontWeight = FontWeight.Bold, color = SettingsPrimary, modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp))
                                        }
                                        Surface(shape = RoundedCornerShape(6.dp), color = Color(0xFFE8F5E9)) {
                                            Text("Offline-First Room Sync", fontSize = 9.5.sp, fontWeight = FontWeight.Bold, color = SettingsGreen, modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp))
                                        }
                                    }
                                }
                            }

                            // Contact Administration Box
                            Surface(
                                modifier = Modifier.fillMaxWidth(),
                                shape = RoundedCornerShape(10.dp),
                                color = Color(0xFFFAFAFA),
                                border = BorderStroke(1.dp, Color(0xFFECEFF1))
                            ) {
                                Column(modifier = Modifier.padding(12.dp)) {
                                    Text("Contact Administration", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = SettingsBlue)
                                    Spacer(modifier = Modifier.height(4.dp))
                                    Text("📞 Support Phone: +91 1800-111-222", fontSize = 11.sp, color = TextPrimary)
                                    Text("✉️ Support Email: support@asha-ehr.gov.in", fontSize = 11.sp, color = TextPrimary)
                                    Text("🚨 Emergency Contact: 108 Emergency Desk", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = SettingsRed)
                                }
                            }

                            // System Version Box
                            Surface(
                                modifier = Modifier.fillMaxWidth(),
                                shape = RoundedCornerShape(10.dp),
                                color = Color(0xFFFAFAFA),
                                border = BorderStroke(1.dp, Color(0xFFECEFF1))
                            ) {
                                Column(modifier = Modifier.padding(12.dp)) {
                                    Text("Live System Architecture & Status", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = SettingsBlue)
                                    Spacer(modifier = Modifier.height(4.dp))
                                    Text("Android Version: v1.0.0 (Native Jetpack Compose)", fontSize = 11.sp, color = TextPrimary)
                                    Text("Backend API Engine: FastAPI (Python)", fontSize = 11.sp, color = TextPrimary)
                                    Text("Database Engine: MongoDB Cloud Atlas", fontSize = 11.sp, color = TextPrimary)
                                    Text("Server Status: 🟢 Online • Connected", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = SettingsGreen)
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    // Edit Profile Modal Dialog
    if (showEditProfileDialog) {
        AlertDialog(
            onDismissRequest = { showEditProfileDialog = false },
            title = { Text("Edit ASHA Worker Profile", fontWeight = FontWeight.Bold, color = SettingsBlue) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    // Profile Photo Edit Trigger inside Edit Profile Dialog
                    Surface(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(8.dp))
                            .clickable {
                                showEditProfileDialog = false
                                showPhotoOptionsDialog = true
                            },
                        color = Color(0xFFE3F2FD),
                        border = BorderStroke(1.dp, Color(0xFF90CAF9))
                    ) {
                        Row(
                            modifier = Modifier.padding(10.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(Icons.Default.CameraAlt, contentDescription = null, tint = SettingsPrimary, modifier = Modifier.size(18.dp))
                            Spacer(modifier = Modifier.width(8.dp))
                            Text("Update / Change Profile Photo", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = SettingsBlue)
                        }
                    }

                    OutlinedTextField(value = workerName, onValueChange = {}, label = { Text("Worker Full Name") }, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = villageInput, onValueChange = { villageInput = it }, label = { Text("Village / Sub-Center") }, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = districtInput, onValueChange = { districtInput = it }, label = { Text("District / Block") }, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = phcInput, onValueChange = { phcInput = it }, label = { Text("PHC Jurisdiction") }, modifier = Modifier.fillMaxWidth())
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        showEditProfileDialog = false
                        scope.launch {
                            snackbarHostState.showSnackbar("Profile updated successfully!")
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = SettingsPrimary)
                ) {
                    Text("Save Changes")
                }
            },
            dismissButton = {
                TextButton(onClick = { showEditProfileDialog = false }) {
                    Text("Cancel")
                }
            }
        )
    }

    // Update Profile Photo Options Dialog
    if (showPhotoOptionsDialog) {
        AlertDialog(
            onDismissRequest = { showPhotoOptionsDialog = false },
            title = {
                Text("Update Profile Photo", fontWeight = FontWeight.Bold, color = SettingsBlue, fontSize = 18.sp)
            },
            text = {
                Column(
                    modifier = Modifier.fillMaxWidth().padding(top = 8.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    // 📷 Take Photo Option
                    Surface(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(10.dp))
                            .clickable {
                                showPhotoOptionsDialog = false
                                if (!hasCamera) {
                                    Toast.makeText(context, "Camera is not supported on this device. Opening gallery.", Toast.LENGTH_LONG).show()
                                    galleryLauncher.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
                                } else {
                                    cameraPermissionLauncher.launch(android.Manifest.permission.CAMERA)
                                }
                            },
                        color = Color(0xFFF5F5F5),
                        shape = RoundedCornerShape(10.dp),
                        border = BorderStroke(1.dp, Color(0xFFE0E0E0))
                    ) {
                        Row(
                            modifier = Modifier.padding(14.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(Icons.Default.CameraAlt, contentDescription = null, tint = SettingsPrimary, modifier = Modifier.size(22.dp))
                            Spacer(modifier = Modifier.width(12.dp))
                            Text("📷 Take Photo", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = SettingsBlue)
                        }
                    }

                    // 🖼 Choose from Gallery Option
                    Surface(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(10.dp))
                            .clickable {
                                showPhotoOptionsDialog = false
                                galleryLauncher.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
                            },
                        color = Color(0xFFF5F5F5),
                        shape = RoundedCornerShape(10.dp),
                        border = BorderStroke(1.dp, Color(0xFFE0E0E0))
                    ) {
                        Row(
                            modifier = Modifier.padding(14.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(Icons.Default.PhotoLibrary, contentDescription = null, tint = SettingsPrimary, modifier = Modifier.size(22.dp))
                            Spacer(modifier = Modifier.width(12.dp))
                            Text("🖼 Choose from Gallery", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = SettingsBlue)
                        }
                    }

                    // 🗑 Remove Photo Option (if photo exists)
                    val hasPhoto = !profilePhotoPath.isNullOrBlank() || !profilePhotoUrl.isNullOrBlank()
                    if (hasPhoto) {
                        Surface(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(10.dp))
                                .clickable {
                                    showPhotoOptionsDialog = false
                                    showRemoveConfirmDialog = true
                                },
                            color = Color(0xFFFFEBEE),
                            shape = RoundedCornerShape(10.dp),
                            border = BorderStroke(1.dp, Color(0xFFFFCDD2))
                        ) {
                            Row(
                                modifier = Modifier.padding(14.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(Icons.Default.Delete, contentDescription = null, tint = SettingsRed, modifier = Modifier.size(22.dp))
                                Spacer(modifier = Modifier.width(12.dp))
                                Text("🗑 Remove Photo", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = SettingsRed)
                            }
                        }
                    }
                }
            },
            confirmButton = {},
            dismissButton = {
                TextButton(onClick = { showPhotoOptionsDialog = false }) {
                    Text("✕ Cancel", color = TextSecondary, fontWeight = FontWeight.Bold)
                }
            }
        )
    }

    // Photo Preview Dialog
    if (showPreviewDialog && pendingPhotoBitmap != null) {
        AlertDialog(
            onDismissRequest = {
                showPreviewDialog = false
                pendingPhotoBitmap = null
            },
            title = {
                Text("Profile Photo Preview", fontWeight = FontWeight.Bold, color = SettingsBlue, fontSize = 18.sp)
            },
            text = {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Surface(
                        modifier = Modifier.size(200.dp),
                        shape = CircleShape,
                        border = BorderStroke(3.dp, SettingsPrimary)
                    ) {
                        Image(
                            bitmap = pendingPhotoBitmap!!.asImageBitmap(),
                            contentDescription = "Photo Preview",
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.fillMaxSize().clip(CircleShape)
                        )
                    }
                    Spacer(modifier = Modifier.height(12.dp))
                    Text("Photo will be cropped to square format", fontSize = 12.sp, color = TextSecondary)
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        val bitmapToSave = pendingPhotoBitmap
                        showPreviewDialog = false
                        pendingPhotoBitmap = null
                        if (bitmapToSave != null) {
                            viewModel.updateProfilePhoto(
                                bitmap = bitmapToSave,
                                onSuccess = {
                                    scope.launch {
                                        snackbarHostState.showSnackbar("Profile photo saved successfully!")
                                    }
                                },
                                onError = { err ->
                                    scope.launch {
                                        snackbarHostState.showSnackbar("Error saving photo: $err")
                                    }
                                }
                            )
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = SettingsPrimary),
                    shape = RoundedCornerShape(8.dp)
                ) {
                    Text("Save Photo", fontWeight = FontWeight.Bold)
                }
            },
            dismissButton = {
                TextButton(
                    onClick = {
                        showPreviewDialog = false
                        pendingPhotoBitmap = null
                    }
                ) {
                    Text("Cancel", color = TextSecondary)
                }
            }
        )
    }

    // Remove Photo Confirmation Dialog
    if (showRemoveConfirmDialog) {
        AlertDialog(
            onDismissRequest = { showRemoveConfirmDialog = false },
            title = {
                Text("Remove Profile Photo?", fontWeight = FontWeight.Bold, color = SettingsBlue, fontSize = 18.sp)
            },
            text = {
                Text("Are you sure you want to delete your profile photo?", fontSize = 14.sp, color = TextSecondary)
            },
            confirmButton = {
                Button(
                    onClick = {
                        showRemoveConfirmDialog = false
                        viewModel.removeProfilePhoto(
                            onSuccess = {
                                scope.launch {
                                    snackbarHostState.showSnackbar("Profile photo removed successfully!")
                                }
                            },
                            onError = { err ->
                                scope.launch {
                                    snackbarHostState.showSnackbar("Error removing photo: $err")
                                }
                            }
                        )
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = SettingsRed),
                    shape = RoundedCornerShape(8.dp)
                ) {
                    Text("Remove", fontWeight = FontWeight.Bold, color = Color.White)
                }
            },
            dismissButton = {
                TextButton(onClick = { showRemoveConfirmDialog = false }) {
                    Text("Cancel", color = TextSecondary)
                }
            }
        )
    }

    // Change Password Dialog
    if (showChangePassDialog) {
        var oldPass by remember { mutableStateOf("") }
        var newPass by remember { mutableStateOf("") }
        var confirmPass by remember { mutableStateOf("") }

        AlertDialog(
            onDismissRequest = { showChangePassDialog = false },
            title = { Text("Change Account Password", fontWeight = FontWeight.Bold, color = SettingsBlue) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = oldPass, onValueChange = { oldPass = it }, label = { Text("Current Password") }, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = newPass, onValueChange = { newPass = it }, label = { Text("New Password") }, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = confirmPass, onValueChange = { confirmPass = it }, label = { Text("Confirm New Password") }, modifier = Modifier.fillMaxWidth())
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        showChangePassDialog = false
                        scope.launch {
                            snackbarHostState.showSnackbar("Password updated successfully!")
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = SettingsBlue)
                ) {
                    Text("Update Password")
                }
            },
            dismissButton = {
                TextButton(onClick = { showChangePassDialog = false }) {
                    Text("Cancel")
                }
            }
        )
    }

    // Logout Confirmation Dialog
    if (showLogoutDialog) {
        AlertDialog(
            onDismissRequest = { showLogoutDialog = false },
            title = { Text("Confirm Account Logout", fontWeight = FontWeight.Bold, color = SettingsRed) },
            text = { Text("Are you sure you want to log out of your ASHA EHR Companion session?") },
            confirmButton = {
                Button(
                    onClick = {
                        showLogoutDialog = false
                        viewModel.logout()
                        onLogout()
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = SettingsRed)
                ) {
                    Text("Logout Now")
                }
            },
            dismissButton = {
                TextButton(onClick = { showLogoutDialog = false }) {
                    Text("Cancel")
                }
            }
        )
    }
}

@Composable
fun WorkerProfileAvatar(
    profilePhotoPath: String?,
    profilePhotoUrl: String?,
    workerName: String,
    size: androidx.compose.ui.unit.Dp = 72.dp,
    showEditOverlay: Boolean = false,
    onEditClick: (() -> Unit)? = null
) {
    val fullUrl = remember(profilePhotoUrl) { ApiConfig.getProfilePhotoFullUrl(profilePhotoUrl) }
    val hasLocalFile = remember(profilePhotoPath) {
        !profilePhotoPath.isNullOrBlank() && File(profilePhotoPath).exists()
    }

    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier.size(size)
    ) {
        Surface(
            modifier = Modifier.fillMaxSize(),
            shape = CircleShape,
            color = Color(0xFFE3F2FD),
            border = BorderStroke(2.dp, SettingsPrimary.copy(alpha = 0.4f))
        ) {
            Box(contentAlignment = Alignment.Center, modifier = Modifier.fillMaxSize()) {
                if (hasLocalFile) {
                    AsyncImage(
                        model = File(profilePhotoPath!!),
                        contentDescription = "Profile Photo",
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize().clip(CircleShape)
                    )
                } else if (!fullUrl.isNullOrBlank()) {
                    AsyncImage(
                        model = fullUrl,
                        contentDescription = "Profile Photo",
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize().clip(CircleShape)
                    )
                } else {
                    Text(
                        text = workerName.take(1).uppercase(),
                        fontSize = (size.value * 0.4f).sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = SettingsPrimary
                    )
                }
            }
        }

        if (showEditOverlay && onEditClick != null) {
            Surface(
                modifier = Modifier
                    .align(Alignment.BottomEnd)
                    .size((size.value * 0.36f).coerceAtLeast(24f).dp)
                    .clip(CircleShape)
                    .clickable { onEditClick() },
                shape = CircleShape,
                color = SettingsPrimary,
                border = BorderStroke(1.5.dp, Color.White),
                shadowElevation = 4.dp
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Icon(
                        imageVector = Icons.Default.Edit,
                        contentDescription = "Edit Profile Photo",
                        tint = Color.White,
                        modifier = Modifier.size((size.value * 0.2f).coerceAtLeast(14f).dp)
                    )
                }
            }
        }
    }
}

@Composable
fun WebSettingsTabChip(
    label: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    isSelected: Boolean,
    onClick: () -> Unit
) {
    Surface(
        modifier = Modifier.clickable { onClick() },
        shape = RoundedCornerShape(8.dp),
        color = if (isSelected) Color(0xFFE3F2FD) else Color.Transparent,
        border = BorderStroke(1.dp, if (isSelected) SettingsPrimary else Color(0xFFCFD8DC))
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(icon, contentDescription = null, tint = if (isSelected) SettingsPrimary else TextSecondary, modifier = Modifier.size(14.dp))
            Spacer(modifier = Modifier.width(6.dp))
            Text(label, fontSize = 12.sp, fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium, color = if (isSelected) SettingsPrimary else TextSecondary)
        }
    }
}

@Composable
fun WebProfileDetailRow(label: String, value: String, icon: androidx.compose.ui.graphics.vector.ImageVector) {
    Column {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(icon, contentDescription = null, tint = SettingsPrimary, modifier = Modifier.size(12.dp))
            Spacer(modifier = Modifier.width(4.dp))
            Text(label, fontSize = 10.5.sp, color = TextSecondary, fontWeight = FontWeight.SemiBold)
        }
        Text(value, fontSize = 13.sp, fontWeight = FontWeight.Bold, color = Color(0xFF263238))
    }
}
