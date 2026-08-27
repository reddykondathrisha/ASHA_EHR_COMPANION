package com.example.ashaehrcompanion.ui.screens

import androidx.compose.animation.*
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.automirrored.filled.HelpOutline
import androidx.compose.material.icons.automirrored.filled.Login
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ashaehrcompanion.viewmodel.AshaViewModel
import kotlinx.coroutines.launch

val BrandNavy = Color(0xFF0D47A1)
val BrandBlue = Color(0xFF1976D2)
val BrandTeal = Color(0xFF00ACC1)
val BrandPink = Color(0xFFE91E63)
val BrandGreen = Color(0xFF2E7D32)
val BrandOrange = Color(0xFFED6C02)
val BrandPurple = Color(0xFF8E24AA)

// -------------------------------------------------------------
// HELPER COMPOSABLE COMPONENTS (Top-level declarations)
// -------------------------------------------------------------

@Composable
fun HeroBadgePill(icon: ImageVector, label: String, color: Color) {
    Surface(
        shape = RoundedCornerShape(20.dp),
        color = Color.White,
        border = BorderStroke(1.dp, color.copy(alpha = 0.4f)),
        shadowElevation = 2.dp
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(icon, contentDescription = null, tint = color, modifier = Modifier.size(13.dp))
            Spacer(modifier = Modifier.width(4.dp))
            Text(label, fontSize = 11.5.sp, fontWeight = FontWeight.Bold, color = color)
        }
    }
}

@Composable
fun FeatureChip(label: String, icon: ImageVector) {
    Surface(
        shape = RoundedCornerShape(12.dp),
        color = Color.White,
        border = BorderStroke(1.dp, Color(0xFFCFD8DC)),
        shadowElevation = 1.dp,
        modifier = Modifier.padding(horizontal = 3.dp, vertical = 2.dp)
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(icon, contentDescription = null, tint = BrandBlue, modifier = Modifier.size(12.dp))
            Spacer(modifier = Modifier.width(4.dp))
            Text(label, fontSize = 11.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF37474F))
        }
    }
}

@Composable
fun MetricCard(
    title: String,
    subtitle: String,
    value: Int,
    icon: ImageVector,
    color: Color,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier.shadow(4.dp, RoundedCornerShape(16.dp), spotColor = color.copy(alpha = 0.2f)),
        shape = RoundedCornerShape(16.dp),
        color = Color.White,
        border = BorderStroke(1.dp, color.copy(alpha = 0.3f))
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Surface(
                modifier = Modifier.size(36.dp),
                shape = CircleShape,
                color = color.copy(alpha = 0.12f)
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Icon(icon, contentDescription = null, tint = color, modifier = Modifier.size(18.dp))
                }
            }

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = value.toString(),
                fontSize = 24.sp,
                fontWeight = FontWeight.ExtraBold,
                color = color
            )

            Text(
                text = title,
                fontSize = 12.5.sp,
                fontWeight = FontWeight.Bold,
                color = BrandNavy,
                textAlign = TextAlign.Center
            )

            Text(
                text = subtitle,
                fontSize = 9.5.sp,
                color = Color(0xFF78909C),
                textAlign = TextAlign.Center
            )
        }
    }
}

@Composable
fun ModuleItemCard(
    badgeText: String,
    title: String,
    desc: String,
    icon: ImageVector,
    themeColor: Color,
    tags: List<String>,
    onExplore: () -> Unit
) {
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .shadow(6.dp, RoundedCornerShape(18.dp), spotColor = themeColor.copy(alpha = 0.15f)),
        shape = RoundedCornerShape(18.dp),
        color = Color.White,
        border = BorderStroke(1.dp, themeColor.copy(alpha = 0.25f))
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Surface(
                shape = RoundedCornerShape(8.dp),
                color = themeColor.copy(alpha = 0.12f)
            ) {
                Text(
                    text = badgeText,
                    fontSize = 10.5.sp,
                    fontWeight = FontWeight.Bold,
                    color = themeColor,
                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                )
            }

            Spacer(modifier = Modifier.height(8.dp))

            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(icon, contentDescription = null, tint = themeColor, modifier = Modifier.size(22.dp))
                Spacer(modifier = Modifier.width(8.dp))
                Text(title, fontSize = 15.sp, fontWeight = FontWeight.Bold, color = BrandNavy)
            }

            Spacer(modifier = Modifier.height(6.dp))

            Text(desc, fontSize = 12.sp, color = Color(0xFF455A64), lineHeight = 17.sp)

            Spacer(modifier = Modifier.height(10.dp))

            Row(
                horizontalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                tags.forEach { tag ->
                    Surface(
                        shape = RoundedCornerShape(6.dp),
                        color = Color(0xFFF1F8E9),
                        border = BorderStroke(0.5.dp, Color(0xFFDCEDC8))
                    ) {
                        Text("✓ $tag", fontSize = 10.sp, color = Color(0xFF33691E), modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp))
                    }
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            TextButton(
                onClick = onExplore,
                contentPadding = PaddingValues(0.dp)
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("Explore Module", fontSize = 12.5.sp, fontWeight = FontWeight.Bold, color = themeColor)
                    Spacer(modifier = Modifier.width(4.dp))
                    Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = null, tint = themeColor, modifier = Modifier.size(13.dp))
                }
            }
        }
    }
}

@Composable
fun WorkflowStepItem(icon: ImageVector, label: String, color: Color) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.width(90.dp)
    ) {
        Surface(
            modifier = Modifier.size(42.dp),
            shape = CircleShape,
            color = color.copy(alpha = 0.12f),
            border = BorderStroke(1.dp, color.copy(alpha = 0.4f))
        ) {
            Box(contentAlignment = Alignment.Center) {
                Icon(icon, contentDescription = null, tint = color, modifier = Modifier.size(20.dp))
            }
        }
        Spacer(modifier = Modifier.height(4.dp))
        Text(label, fontSize = 10.5.sp, fontWeight = FontWeight.Bold, color = BrandNavy, textAlign = TextAlign.Center)
    }
}

@Composable
fun RecordBulletItem(boldText: String, normalText: String) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 3.dp),
        verticalAlignment = Alignment.Top
    ) {
        Icon(Icons.Default.CheckCircle, contentDescription = null, tint = BrandOrange, modifier = Modifier.size(14.dp).padding(top = 2.dp))
        Spacer(modifier = Modifier.width(6.dp))
        Text(
            text = androidx.compose.ui.text.buildAnnotatedString {
                append(boldText)
                append(" ")
                append(normalText)
            },
            fontSize = 11.5.sp,
            color = Color(0xFF37474F),
            lineHeight = 16.sp
        )
    }
}

@Composable
fun OfflineStepItem(icon: ImageVector, title: String, desc: String, iconColor: Color) {
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp),
        shape = RoundedCornerShape(14.dp),
        color = Color(0x2BFFFFFF),
        border = BorderStroke(1.dp, Color(0x33FFFFFF))
    ) {
        Row(
            modifier = Modifier.padding(12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Surface(
                modifier = Modifier.size(38.dp),
                shape = CircleShape,
                color = iconColor.copy(alpha = 0.2f)
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Icon(icon, contentDescription = null, tint = iconColor, modifier = Modifier.size(20.dp))
                }
            }
            Spacer(modifier = Modifier.width(12.dp))
            Column {
                Text(title, fontSize = 13.sp, fontWeight = FontWeight.Bold, color = Color.White)
                Text(desc, fontSize = 11.sp, color = Color(0xFFB0BEC5), lineHeight = 15.sp)
            }
        }
    }
}

@Composable
fun MiniToolCard(title: String, icon: ImageVector, color: Color, modifier: Modifier = Modifier) {
    Surface(
        modifier = modifier.shadow(2.dp, RoundedCornerShape(12.dp)),
        shape = RoundedCornerShape(12.dp),
        color = Color.White,
        border = BorderStroke(1.dp, color.copy(alpha = 0.3f))
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(icon, contentDescription = null, tint = color, modifier = Modifier.size(18.dp))
            Spacer(modifier = Modifier.width(8.dp))
            Text(title, fontSize = 12.sp, fontWeight = FontWeight.Bold, color = BrandNavy)
        }
    }
}

@Composable
fun HeroVectorScene(modifier: Modifier = Modifier) {
    Surface(
        modifier = modifier
            .fillMaxWidth()
            .shadow(12.dp, RoundedCornerShape(20.dp), spotColor = Color(0x261976D2)),
        shape = RoundedCornerShape(20.dp),
        color = Color.White,
        border = BorderStroke(1.dp, Color(0xFFBBDEFB))
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(280.dp)
                .clip(RoundedCornerShape(20.dp))
                .background(
                    Brush.verticalGradient(
                        colors = listOf(Color(0xFFE0F7FA), Color(0xFFF4F8FC))
                    )
                )
        ) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                val w = size.width
                val h = size.height

                // 1. Sun glow in top right
                drawCircle(
                    color = Color(0xFFFFF9C4),
                    radius = 70f,
                    center = Offset(w * 0.85f, h * 0.2f),
                    alpha = 0.4f
                )
                drawCircle(
                    color = Color(0xFFFFF176),
                    radius = 45f,
                    center = Offset(w * 0.85f, h * 0.2f),
                    alpha = 0.8f
                )

                // 2. Rolling Back Hill
                val hillBackPath = Path().apply {
                    moveTo(0f, h * 0.62f)
                    quadraticTo(w * 0.3f, h * 0.45f, w * 0.6f, h * 0.55f)
                    quadraticTo(w * 0.8f, h * 0.62f, w, h * 0.48f)
                    lineTo(w, h)
                    lineTo(0f, h)
                    close()
                }
                drawPath(
                    path = hillBackPath,
                    brush = Brush.verticalGradient(listOf(Color(0xFFA5D6A7), Color(0xFF81C784)))
                )

                // 3. Rolling Front Hill
                val hillFrontPath = Path().apply {
                    moveTo(0f, h * 0.74f)
                    quadraticTo(w * 0.35f, h * 0.58f, w * 0.7f, h * 0.7f)
                    quadraticTo(w * 0.88f, h * 0.75f, w, h * 0.64f)
                    lineTo(w, h)
                    lineTo(0f, h)
                    close()
                }
                drawPath(
                    path = hillFrontPath,
                    brush = Brush.verticalGradient(listOf(Color(0xFF66BB6A), Color(0xFF388E3C)))
                )

                // 4. Village Trees (Left & Right)
                // Left Tree
                drawCircle(color = Color(0xFF2E7D32), radius = 22f, center = Offset(w * 0.08f, h * 0.58f))
                drawCircle(color = Color(0xFF388E3C), radius = 18f, center = Offset(w * 0.11f, h * 0.55f))
                drawRect(color = Color(0xFF4E342E), topLeft = Offset(w * 0.08f - 3f, h * 0.58f + 10f), size = Size(6f, 25f))

                // Right Tree
                drawCircle(color = Color(0xFF2E7D32), radius = 20f, center = Offset(w * 0.92f, h * 0.62f))
                drawRect(color = Color(0xFF4E342E), topLeft = Offset(w * 0.92f - 2.5f, h * 0.62f + 10f), size = Size(5f, 20f))

                // 5. Village House (Left Side)
                val houseLeft = w * 0.18f
                val houseTop = h * 0.58f
                drawRoundRect(
                    color = Color(0xFFFFF8E1),
                    topLeft = Offset(houseLeft, houseTop + 18f),
                    size = Size(42f, 28f),
                    cornerRadius = CornerRadius(4f, 4f)
                )
                val roofPath = Path().apply {
                    moveTo(houseLeft - 5f, houseTop + 18f)
                    lineTo(houseLeft + 21f, houseTop)
                    lineTo(houseLeft + 47f, houseTop + 18f)
                    close()
                }
                drawPath(roofPath, color = Color(0xFFFF7043))
                drawRoundRect(
                    color = Color(0xFF5D4037),
                    topLeft = Offset(houseLeft + 15f, houseTop + 28f),
                    size = Size(12f, 18f),
                    cornerRadius = CornerRadius(2f, 2f)
                )

                // 6. Health & Wellness Centre Building (Right/Center Side)
                val clinicLeft = w * 0.54f
                val clinicTop = h * 0.40f
                val clinicW = w * 0.38f
                val clinicH = h * 0.38f

                // Clinic Wall
                drawRoundRect(
                    brush = Brush.linearGradient(listOf(Color.White, Color(0xFFE3F2FD))),
                    topLeft = Offset(clinicLeft, clinicTop + 30f),
                    size = Size(clinicW, clinicH),
                    cornerRadius = CornerRadius(8f, 8f)
                )
                // Clinic Roof (Blue triangular roof)
                val clinicRoofPath = Path().apply {
                    moveTo(clinicLeft - 10f, clinicTop + 32f)
                    lineTo(clinicLeft + clinicW / 2, clinicTop - 10f)
                    lineTo(clinicLeft + clinicW + 10f, clinicTop + 32f)
                    close()
                }
                drawPath(clinicRoofPath, color = Color(0xFF1565C0))

                // Red Cross Circle Badge
                val crossCenterX = clinicLeft + clinicW / 2
                val crossCenterY = clinicTop + 12f
                drawCircle(color = Color.White, radius = 14f, center = Offset(crossCenterX, crossCenterY))
                drawRoundRect(color = Color(0xFFD32F2F), topLeft = Offset(crossCenterX - 8f, crossCenterY - 2.5f), size = Size(16f, 5f), cornerRadius = CornerRadius(1f, 1f))
                drawRoundRect(color = Color(0xFFD32F2F), topLeft = Offset(crossCenterX - 2.5f, crossCenterY - 8f), size = Size(5f, 16f), cornerRadius = CornerRadius(1f, 1f))

                // Clinic Door
                drawRoundRect(
                    color = Color(0xFF0D47A1),
                    topLeft = Offset(crossCenterX - 14f, clinicTop + clinicH - 18f),
                    size = Size(28f, 48f),
                    cornerRadius = CornerRadius(3f, 3f)
                )
                // Clinic Windows
                drawRoundRect(
                    color = Color(0xFFE3F2FD),
                    topLeft = Offset(clinicLeft + 12f, clinicTop + 45f),
                    size = Size(20f, 20f),
                    cornerRadius = CornerRadius(3f, 3f)
                )
                drawRoundRect(
                    color = Color(0xFFE3F2FD),
                    topLeft = Offset(clinicLeft + clinicW - 32f, clinicTop + 45f),
                    size = Size(20f, 20f),
                    cornerRadius = CornerRadius(3f, 3f)
                )

                // 7. ASHA Worker Figure (Center Side)
                val ashaX = w * 0.38f
                val ashaY = h * 0.44f

                // Hair & Face
                drawCircle(color = Color(0xFF4E342E), radius = 18f, center = Offset(ashaX + 25f, ashaY + 18f))
                drawCircle(color = Color(0xFFFFCC80), radius = 15f, center = Offset(ashaX + 25f, ashaY + 15f))
                val hairFront = Path().apply {
                    moveTo(ashaX + 10f, ashaY + 15f)
                    quadraticTo(ashaX + 25f, ashaY + 5f, ashaX + 40f, ashaY + 15f)
                    close()
                }
                drawPath(hairFront, color = Color(0xFF3E2723))

                // Body / Blue-Pink Sari Vest
                val vestPath = Path().apply {
                    moveTo(ashaX + 5f, ashaY + 38f)
                    lineTo(ashaX + 45f, ashaY + 38f)
                    lineTo(ashaX + 40f, ashaY + 95f)
                    lineTo(ashaX + 10f, ashaY + 95f)
                    close()
                }
                drawPath(vestPath, brush = Brush.linearGradient(listOf(Color(0xFF1976D2), Color(0xFF0D47A1))))
                // Pink Sari Border
                val pinkBorderPath = Path().apply {
                    moveTo(ashaX + 15f, ashaY + 38f)
                    lineTo(ashaX + 28f, ashaY + 95f)
                    lineTo(ashaX + 20f, ashaY + 95f)
                    close()
                }
                drawPath(pinkBorderPath, color = Color(0xFFE91E63))

                // Digital Tablet in ASHA Worker's Hand
                drawRoundRect(
                    color = Color.White,
                    topLeft = Offset(ashaX + 26f, ashaY + 48f),
                    size = Size(28f, 38f),
                    cornerRadius = CornerRadius(4f, 4f)
                )
                drawRoundRect(
                    color = Color(0xFF0D47A1),
                    topLeft = Offset(ashaX + 28f, ashaY + 50f),
                    size = Size(24f, 34f),
                    cornerRadius = CornerRadius(2f, 2f)
                )
                // Live Data Lines on Tablet Screen
                drawLine(color = Color(0xFF4DD0E1), start = Offset(ashaX + 32f, ashaY + 58f), end = Offset(ashaX + 48f, ashaY + 58f), strokeWidth = 3f)
                drawLine(color = Color(0xFF81C784), start = Offset(ashaX + 32f, ashaY + 65f), end = Offset(ashaX + 44f, ashaY + 65f), strokeWidth = 3f)
                drawCircle(color = Color(0xFF81C784), radius = 3f, center = Offset(ashaX + 34f, ashaY + 74f))

                // 8. Mother & Child Figure (Left of ASHA Worker)
                val momX = w * 0.22f
                val momY = h * 0.52f
                drawCircle(color = Color(0xFFFFCC80), radius = 13f, center = Offset(momX + 20f, momY + 18f))
                val momBody = Path().apply {
                    moveTo(momX + 5f, momY + 35f)
                    quadraticTo(momX + 20f, momY + 22f, momX + 35f, momY + 35f)
                    lineTo(momX + 35f, momY + 80f)
                    lineTo(momX + 5f, momY + 80f)
                    close()
                }
                drawPath(momBody, color = Color(0xFFC2185B))
                // Baby head & blanket
                drawCircle(color = Color(0xFFFFE0B2), radius = 8f, center = Offset(momX + 26f, momY + 42f))
                drawOval(color = Color(0xFFE1BEE7), topLeft = Offset(momX + 20f, momY + 48f), size = Size(14f, 20f))
            }

            // Floating Badges over the canvas scene
            // Top Left: Live Health Data
            Surface(
                modifier = Modifier
                    .align(Alignment.TopStart)
                    .padding(start = 14.dp, top = 14.dp),
                shape = RoundedCornerShape(12.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Color(0xFFBBDEFB)),
                shadowElevation = 4.dp
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(Icons.Default.Favorite, contentDescription = null, tint = BrandPink, modifier = Modifier.size(14.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Column {
                        Text("Live Health Data", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = BrandNavy)
                        Text("Vitals & ANC Records Active", fontSize = 9.5.sp, color = BrandBlue)
                    }
                }
            }

            // Bottom Center: Offline Sync
            Surface(
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .padding(bottom = 12.dp),
                shape = RoundedCornerShape(20.dp),
                color = Color(0xFFFFF3E0),
                border = BorderStroke(1.dp, Color(0xFFFFCC80)),
                shadowElevation = 4.dp
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(Icons.Default.Sync, contentDescription = null, tint = BrandOrange, modifier = Modifier.size(14.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("Offline Sync • Ready to Synchronize", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFFE65100))
                }
            }
        }
    }
}

@Composable
fun TechShowcaseCard(title: String, desc: String, icon: ImageVector, color: Color, modifier: Modifier = Modifier) {
    Surface(
        modifier = modifier.shadow(4.dp, RoundedCornerShape(14.dp)),
        shape = RoundedCornerShape(14.dp),
        color = Color.White,
        border = BorderStroke(1.dp, color.copy(alpha = 0.3f))
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth()
            ) {
                Surface(
                    modifier = Modifier.size(32.dp),
                    shape = CircleShape,
                    color = color.copy(alpha = 0.12f)
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(icon, contentDescription = null, tint = color, modifier = Modifier.size(16.dp))
                    }
                }
                Spacer(modifier = Modifier.width(10.dp))
                Text(
                    text = title,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold,
                    color = BrandNavy,
                    modifier = Modifier.weight(1f),
                    softWrap = true
                )
            }
            Spacer(modifier = Modifier.height(6.dp))
            Text(desc, fontSize = 11.sp, color = Color(0xFF546E7A), lineHeight = 15.sp)
        }
    }
}

// -------------------------------------------------------------
// MAIN LANDING SCREEN COMPOSABLE
// -------------------------------------------------------------

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun LandingScreen(
    viewModel: AshaViewModel,
    onSignInClick: () -> Unit
) {
    val scrollState = rememberScrollState()
    val scope = rememberCoroutineScope()

    var showHelpModal by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        viewModel.fetchDashboardSummary(wId = "all")
    }

    // Collect Real-time Sub-Center Statistics from AshaViewModel
    val summaryState by viewModel.summary.collectAsState()

    val totalPatients = summaryState?.totalPatients ?: 0
    val registeredMothers = summaryState?.pregnantWomen ?: 0
    val registeredChildren = summaryState?.childRecords ?: 0
    val homeVisitsCompleted = summaryState?.telemedicineConsultations ?: summaryState?.todaysVisits ?: 0
    val followupsScheduled = summaryState?.followupsDueToday ?: 0

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(
                brush = Brush.linearGradient(
                    colors = listOf(
                        Color(0xFFF4F8FC),
                        Color(0xFFEBF3FA),
                        Color(0xFFE3EDF7)
                    )
                )
            )
    ) {
        // BACKGROUND AMBIENT GLOW SPOTS & CURVES
        Canvas(modifier = Modifier.fillMaxSize()) {
            val width = size.width
            val height = size.height

            // Top Right Glow Spot
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(Color(0x1F1976D2), Color.Transparent),
                    center = Offset(width * 0.85f, height * 0.08f),
                    radius = width * 0.55f
                ),
                center = Offset(width * 0.85f, height * 0.08f),
                radius = width * 0.55f
            )

            // Middle Left Glow Spot
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(Color(0x1800ACC1), Color.Transparent),
                    center = Offset(width * 0.1f, height * 0.45f),
                    radius = width * 0.5f
                ),
                center = Offset(width * 0.1f, height * 0.45f),
                radius = width * 0.5f
            )

            // Bottom Wave Path
            val path = Path().apply {
                moveTo(0f, height * 0.85f)
                quadraticTo(width * 0.4f, height * 0.8f, width * 0.75f, height * 0.86f)
                quadraticTo(width * 0.9f, height * 0.88f, width, height * 0.84f)
                lineTo(width, height)
                lineTo(0f, height)
                close()
            }
            drawPath(path = path, color = Color(0x2BCE93D8))
        }

        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(scrollState)
        ) {
            // TOP HEADER NAVIGATION BAR
            Surface(
                modifier = Modifier.fillMaxWidth(),
                color = Color(0xF7FFFFFF),
                shadowElevation = 4.dp,
                border = BorderStroke(1.dp, Color(0x1F0D47A1))
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    // BRAND LOGO & TITLE
                    Row(
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Surface(
                            modifier = Modifier.size(40.dp),
                            shape = CircleShape,
                            color = Color(0xFFE3F2FD),
                            border = BorderStroke(1.dp, BrandBlue)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(
                                    imageVector = Icons.Default.LocalHospital,
                                    contentDescription = "Logo",
                                    tint = BrandBlue,
                                    modifier = Modifier.size(22.dp)
                                )
                            }
                        }

                        Spacer(modifier = Modifier.width(10.dp))

                        Column {
                            Text(
                                text = "ASHA EHR Companion",
                                fontSize = 16.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = BrandNavy,
                                letterSpacing = (-0.3).sp
                            )
                            Text(
                                text = "Rural Health • Digital Future",
                                fontSize = 10.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = Color(0xFF00838F)
                            )
                        }
                    }

                    // TOP RIGHT ACTIONS (Help Center + Sign In)
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        IconButton(
                            onClick = { showHelpModal = true },
                            modifier = Modifier
                                .size(36.dp)
                                .background(Color(0xFFE3F2FD), CircleShape)
                        ) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.HelpOutline,
                                contentDescription = "Help Center",
                                tint = BrandBlue,
                                modifier = Modifier.size(18.dp)
                            )
                        }

                        Button(
                            onClick = onSignInClick,
                            colors = ButtonDefaults.buttonColors(containerColor = BrandBlue),
                            shape = RoundedCornerShape(12.dp),
                            contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp),
                            elevation = ButtonDefaults.buttonElevation(defaultElevation = 2.dp)
                        ) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.Login,
                                contentDescription = "Sign In",
                                tint = Color.White,
                                modifier = Modifier.size(15.dp)
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = "Sign In",
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color.White
                            )
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            // HERO SECTION
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                // TOP BADGE PILLS
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.padding(bottom = 12.dp)
                ) {
                    HeroBadgePill(icon = Icons.Default.Shield, label = "Rural Healthcare", color = BrandBlue)
                    HeroBadgePill(icon = Icons.Default.WifiOff, label = "Offline Capable", color = BrandOrange)
                }

                // MAIN HEADLINE
                Text(
                    text = "Empowering Rural Healthcare\nThrough Digital Innovation",
                    fontSize = 24.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = BrandNavy,
                    textAlign = TextAlign.Center,
                    lineHeight = 31.sp,
                    letterSpacing = (-0.5).sp,
                    modifier = Modifier.padding(horizontal = 8.dp)
                )

                Spacer(modifier = Modifier.height(12.dp))

                // SUB-DESCRIPTION
                Text(
                    text = "ASHA EHR Companion helps ASHA workers securely manage patient records, maternal and child healthcare, immunization, home visits, follow-up care, AI-assisted health risk screening and healthcare reporting.",
                    fontSize = 13.5.sp,
                    fontWeight = FontWeight.Normal,
                    color = Color(0xFF455A64),
                    textAlign = TextAlign.Center,
                    lineHeight = 20.sp,
                    modifier = Modifier.padding(horizontal = 12.dp)
                )

                Spacer(modifier = Modifier.height(20.dp))

                // HERO BUTTONS: SIGN IN TO CONTINUE & EXPLORE PLATFORM
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Button(
                        onClick = onSignInClick,
                        modifier = Modifier
                            .weight(1.2f)
                            .height(48.dp),
                        shape = RoundedCornerShape(14.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = BrandNavy),
                        elevation = ButtonDefaults.buttonElevation(defaultElevation = 6.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Default.Lock,
                            contentDescription = null,
                            tint = Color.White,
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(
                            text = "Sign In to Continue",
                            fontSize = 13.5.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = Color.White
                        )
                    }

                    OutlinedButton(
                        onClick = {
                            scope.launch {
                                scrollState.animateScrollTo(650)
                            }
                        },
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp),
                        shape = RoundedCornerShape(14.dp),
                        border = BorderStroke(1.5.dp, BrandBlue),
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = BrandBlue)
                    ) {
                        Icon(
                            imageVector = Icons.Default.Explore,
                            contentDescription = null,
                            tint = BrandBlue,
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(modifier = Modifier.width(4.dp))
                        Text(
                            text = "Explore Platform",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Bold,
                            color = BrandBlue
                        )
                    }
                }

                Spacer(modifier = Modifier.height(18.dp))

                // FEATURE BADGES FLOW ROW
                FlowRow(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.Center,
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    FeatureChip(label = "Secure Records", icon = Icons.Default.Lock)
                    FeatureChip(label = "AI Assisted", icon = Icons.Default.Psychology)
                    FeatureChip(label = "Offline Support", icon = Icons.Default.WifiOff)
                    FeatureChip(label = "Home Visits", icon = Icons.Default.HomeWork)
                    FeatureChip(label = "Follow-up Tracking", icon = Icons.Default.CheckCircle)
                }

                Spacer(modifier = Modifier.height(20.dp))

                // HERO ILLUSTRATION CARD (Vector Scene matching Web SVG)
                HeroVectorScene()
            }

            Spacer(modifier = Modifier.height(28.dp))

            // REAL-TIME SUB-CENTER OPERATIONAL METRICS
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Surface(
                    shape = RoundedCornerShape(20.dp),
                    color = Color(0xFFE3F2FD),
                    border = BorderStroke(1.dp, Color(0xFFBBDEFB))
                ) {
                    Text(
                        text = "🛢️ Real Backend Data • MongoDB",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = BrandBlue,
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                    )
                }

                Spacer(modifier = Modifier.height(8.dp))

                Text(
                    text = "Real-Time Sub-Center Operational Metrics",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = BrandNavy,
                    textAlign = TextAlign.Center
                )

                Text(
                    text = "Dynamic statistics fetched directly from active patient & healthcare database records",
                    fontSize = 11.5.sp,
                    color = Color(0xFF546E7A),
                    textAlign = TextAlign.Center
                )

                Spacer(modifier = Modifier.height(16.dp))

                // STATS METRICS GRID
                Column(
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        MetricCard(
                            title = "Total Patients",
                            subtitle = "Registered village roster",
                            value = totalPatients,
                            icon = Icons.Default.Group,
                            color = BrandBlue,
                            modifier = Modifier.weight(1f)
                        )
                        MetricCard(
                            title = "Registered Mothers",
                            subtitle = "Pregnancy & ANC records",
                            value = registeredMothers,
                            icon = Icons.Default.Favorite,
                            color = BrandPink,
                            modifier = Modifier.weight(1f)
                        )
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        MetricCard(
                            title = "Children",
                            subtitle = "Pediatric growth (0-5y)",
                            value = registeredChildren,
                            icon = Icons.Default.ChildCare,
                            color = BrandGreen,
                            modifier = Modifier.weight(1f)
                        )
                        MetricCard(
                            title = "Home Visits",
                            subtitle = "Doorstep field visits",
                            value = homeVisitsCompleted,
                            icon = Icons.Default.HomeWork,
                            color = BrandOrange,
                            modifier = Modifier.weight(1f)
                        )
                    }

                    MetricCard(
                        title = "Follow-ups Scheduled",
                        subtitle = "Active doorstep reviews due",
                        value = followupsScheduled,
                        icon = Icons.Default.Timeline,
                        color = BrandPurple,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }

            Spacer(modifier = Modifier.height(32.dp))

            // COMPLETE RURAL HEALTHCARE MANAGEMENT MODULES
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Surface(
                    shape = RoundedCornerShape(20.dp),
                    color = Color(0xFFE8F5E9),
                    border = BorderStroke(1.dp, Color(0xFFA5D6A7))
                ) {
                    Text(
                        text = "⚙️ Modern Modular Architecture",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = BrandGreen,
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                    )
                }

                Spacer(modifier = Modifier.height(8.dp))

                Text(
                    text = "Complete Rural Healthcare Management",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = BrandNavy,
                    textAlign = TextAlign.Center
                )

                Text(
                    text = "Everything an ASHA worker needs in one digital platform.",
                    fontSize = 11.5.sp,
                    color = Color(0xFF546E7A),
                    textAlign = TextAlign.Center
                )

                Spacer(modifier = Modifier.height(16.dp))

                // MODULES LIST
                Column(
                    verticalArrangement = Arrangement.spacedBy(14.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    ModuleItemCard(
                        badgeText = "ANC Care & High-Risk Alerts",
                        title = "Maternal Health & ANC",
                        desc = "Track pregnancies, ANC visits, EDD calculation, gestational indicators and high-risk follow-up care.",
                        icon = Icons.Default.Favorite,
                        themeColor = BrandPink,
                        tags = listOf("Pregnancy", "ANC Checks", "EDD Tracker"),
                        onExplore = onSignInClick
                    )

                    ModuleItemCard(
                        badgeText = "Pediatric Growth & SAM/MAM",
                        title = "Child Health & Nutrition",
                        desc = "Monitor pediatric health, WHO growth metrics, SAM/MAM nutritional status, and developmental follow-up.",
                        icon = Icons.Default.ChildCare,
                        themeColor = BrandGreen,
                        tags = listOf("Growth Curve", "WHO Nutrition", "Infant Care"),
                        onExplore = onSignInClick
                    )

                    ModuleItemCard(
                        badgeText = "Infant Vaccine Schedules",
                        title = "Immunization Management",
                        desc = "Track vaccine administration, due doses, infant immunization schedules, and field vaccination checkups.",
                        icon = Icons.Default.Shield,
                        themeColor = BrandTeal,
                        tags = listOf("Vaccine Roster", "Due Reminders", "Dose History"),
                        onExplore = onSignInClick
                    )

                    ModuleItemCard(
                        badgeText = "Replaces Telemedicine",
                        title = "Home Visits & Follow-up",
                        desc = "Record patient home visits, clinical observations, vital measurements, medication adherence, and next follow-up dates.",
                        icon = Icons.Default.HomeWork,
                        themeColor = BrandOrange,
                        tags = listOf("Doorstep Care", "Vitals Log", "Follow-ups"),
                        onExplore = onSignInClick
                    )

                    ModuleItemCard(
                        badgeText = "Decision Support Engine",
                        title = "AI Health Risk Screening",
                        desc = "Machine-learning risk assessment engine providing clinical decision-support indicators for early medical officer intervention.",
                        icon = Icons.Default.Psychology,
                        themeColor = BrandPurple,
                        tags = listOf("Risk Scoring", "Triage Assist", "Decision Support"),
                        onExplore = onSignInClick
                    )
                }
            }

            Spacer(modifier = Modifier.height(32.dp))

            // DOORSTEP FIELD CARE WORKFLOW DIAGRAM & FIELD RECORD LIST
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
                shape = RoundedCornerShape(20.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Color(0xFFE0E0E0)),
                shadowElevation = 4.dp
            ) {
                Column(
                    modifier = Modifier.padding(20.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = Color(0xFFFFF3E0),
                        border = BorderStroke(1.dp, Color(0xFFFFE0B2))
                    ) {
                        Text(
                            text = "🏠 Doorstep Field Care Workflow",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            color = BrandOrange,
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                        )
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    Text(
                        text = "Healthcare Beyond the Clinic",
                        fontSize = 18.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = BrandNavy,
                        textAlign = TextAlign.Center
                    )

                    Text(
                        text = "Track patient care directly from the field with digital doorstep visit recording.",
                        fontSize = 11.5.sp,
                        color = Color(0xFF546E7A),
                        textAlign = TextAlign.Center
                    )

                    Spacer(modifier = Modifier.height(16.dp))

                    // STEPS ROW
                    FlowRow(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceEvenly,
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        WorkflowStepItem(icon = Icons.Default.HomeWork, label = "Home Visit", color = BrandOrange)
                        WorkflowStepItem(icon = Icons.Default.PersonSearch, label = "Patient Assessment", color = BrandBlue)
                        WorkflowStepItem(icon = Icons.Default.MonitorHeart, label = "Vital Measurements", color = BrandPink)
                        WorkflowStepItem(icon = Icons.Default.Medication, label = "Medication", color = BrandGreen)
                        WorkflowStepItem(icon = Icons.Default.Event, label = "Follow-up Date", color = BrandPurple)
                        WorkflowStepItem(icon = Icons.Default.CloudUpload, label = "EHR Sync", color = BrandTeal)
                    }

                    Spacer(modifier = Modifier.height(20.dp))

                    // FIELD WORKER RECORDS LIST CARD
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(16.dp),
                        color = Color(0xFFFFF8E1),
                        border = BorderStroke(1.dp, Color(0xFFFFECB3))
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Text(
                                text = "ASHA Field Workers Can Record:",
                                fontSize = 13.5.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = BrandOrange
                            )

                            Spacer(modifier = Modifier.height(8.dp))

                            RecordBulletItem("• Visit Date & Time:", "Automatic timestamping for field audit")
                            RecordBulletItem("• Patient Identification:", "RCH ID & village demographic link")
                            RecordBulletItem("• Reason for Visit:", "ANC checkup, PNC care, growth check, chronic review")
                            RecordBulletItem("• Symptoms Observed:", "Fever, edema, fatigue, cough, dizziness")
                            RecordBulletItem("• Vital Measurements:", "Systolic/Diastolic BP, Pulse, Hb, Temp")
                            RecordBulletItem("• Medication Adherence:", "Iron Folic Acid, Calcium, prescribed drugs")
                            RecordBulletItem("• General Observations & Next Date:", "Scheduled doorstep follow-up date")
                        }
                    }

                    Spacer(modifier = Modifier.height(16.dp))

                    Button(
                        onClick = onSignInClick,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(46.dp),
                        shape = RoundedCornerShape(14.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = BrandOrange)
                    ) {
                        Text("Go to Home Visits & Follow-up Module →", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = Color.White)
                    }
                }
            }

            Spacer(modifier = Modifier.height(32.dp))

            // -------------------------------------------------------------
            // BUILT FOR LOW-CONNECTIVITY AREAS SECTION
            // -------------------------------------------------------------
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
                shape = RoundedCornerShape(22.dp),
                color = Color.Unspecified
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(
                            brush = Brush.linearGradient(
                                colors = listOf(Color(0xFF0D47A1), Color(0xFF1565C0), Color(0xFF4A148C))
                            )
                        )
                        .padding(20.dp)
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = Color(0x33FFFFFF),
                            border = BorderStroke(1.dp, Color(0x4DFFFFFF))
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 5.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(Icons.Default.WifiOff, contentDescription = null, tint = Color.White, modifier = Modifier.size(13.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("Uninterrupted Rural Connectivity", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color.White)
                            }
                        }

                        Spacer(modifier = Modifier.height(10.dp))

                        Text(
                            text = "Built for Low-Connectivity Areas",
                            fontSize = 20.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = Color.White,
                            textAlign = TextAlign.Center
                        )

                        Spacer(modifier = Modifier.height(4.dp))

                        Text(
                            text = "Work seamless in distant villages. Patient records save locally and automatically sync when cellular or Wi-Fi connectivity restores.",
                            fontSize = 12.sp,
                            color = Color(0xFFE0E0E0),
                            textAlign = TextAlign.Center,
                            lineHeight = 17.sp
                        )

                        Spacer(modifier = Modifier.height(18.dp))

                        // 5 OFFLINE STEPS
                        OfflineStepItem(
                            icon = Icons.Default.PhoneAndroid,
                            title = "📱 1. Record Offline",
                            desc = "Log patient ANC, visits, and child details without active internet.",
                            iconColor = Color(0xFF80DEEA)
                        )
                        OfflineStepItem(
                            icon = Icons.Default.Save,
                            title = "💾 2. Save Locally",
                            desc = "Stored in encrypted local device cache storage safely.",
                            iconColor = Color(0xFF81C784)
                        )
                        OfflineStepItem(
                            icon = Icons.Default.FlashOn,
                            title = "📡 3. Connection Restored",
                            desc = "Network state is automatically detected upon returning to signal.",
                            iconColor = Color(0xFFFFD54F)
                        )
                        OfflineStepItem(
                            icon = Icons.Default.Cloud,
                            title = "☁️ 4. Synchronize",
                            desc = "Background engine syncs queued records directly to MongoDB.",
                            iconColor = Color(0xFFFF8A65)
                        )
                        OfflineStepItem(
                            icon = Icons.Default.CheckCircle,
                            title = "✅ 5. EHR Updated",
                            desc = "Updated health records available across the entire sub-center EHR.",
                            iconColor = Color(0xFFB388FF)
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(32.dp))

            // -------------------------------------------------------------
            // AI HEALTH RISK SECTION
            // -------------------------------------------------------------
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
                shape = RoundedCornerShape(20.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Color(0xFFE1BEE7)),
                shadowElevation = 4.dp
            ) {
                Column(modifier = Modifier.padding(20.dp)) {
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = Color(0xFFF3E5F5)
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(Icons.Default.Psychology, contentDescription = null, tint = BrandPurple, modifier = Modifier.size(14.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("AI Decision Support Engine", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = BrandPurple)
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    Text(
                        text = "AI-Assisted Health Risk Screening",
                        fontSize = 20.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = Color(0xFF4A148C)
                    )

                    Spacer(modifier = Modifier.height(6.dp))

                    Text(
                        text = "The AI risk engine assists ASHA workers by evaluating patient vitals, gestational age, symptoms, and medical history to highlight potential high-risk cases for medical officer review.",
                        fontSize = 12.sp,
                        color = Color(0xFF455A64),
                        lineHeight = 17.sp
                    )

                    Spacer(modifier = Modifier.height(14.dp))

                    // DISCLAIMER CARD
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = Color(0xFFF3E5F5),
                        border = BorderStroke(1.dp, Color(0xFFE1BEE7))
                    ) {
                        Row(
                            modifier = Modifier.padding(12.dp),
                            verticalAlignment = Alignment.Top
                        ) {
                            Icon(Icons.Default.Shield, contentDescription = null, tint = BrandPurple, modifier = Modifier.size(18.dp).padding(top = 2.dp))
                            Spacer(modifier = Modifier.width(8.dp))
                            Text(
                                text = "Decision-Support Assistance: AI provides clinical screening and risk indicators to assist field workers. It does not replace medical professional judgment or clinical diagnosis.",
                                fontSize = 11.5.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = Color(0xFF4A148C),
                                lineHeight = 16.sp
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(16.dp))

                    // AI PIPELINE BOX
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(14.dp),
                        color = Color(0xFFFAF5FB),
                        border = BorderStroke(1.dp, Color(0xFFF3E5F5))
                    ) {
                        Column(modifier = Modifier.padding(14.dp)) {
                            Text("AI Screening Pipeline", fontSize = 13.5.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF4A148C))
                            Spacer(modifier = Modifier.height(10.dp))

                            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                Surface(shape = RoundedCornerShape(8.dp), color = Color.White, border = BorderStroke(1.dp, Color(0xFFE1BEE7)), modifier = Modifier.fillMaxWidth()) {
                                    Column(modifier = Modifier.padding(10.dp)) {
                                        Text("1. Patient Data", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = BrandPurple)
                                        Text("Vitals, Trimester, Symptoms", fontSize = 10.5.sp, color = Color(0xFF546E7A))
                                    }
                                }
                                Icon(Icons.Default.ArrowDownward, contentDescription = null, tint = BrandPurple, modifier = Modifier.size(14.dp).align(Alignment.CenterHorizontally))

                                Surface(shape = RoundedCornerShape(8.dp), color = Color.White, border = BorderStroke(1.dp, Color(0xFFE1BEE7)), modifier = Modifier.fillMaxWidth()) {
                                    Column(modifier = Modifier.padding(10.dp)) {
                                        Text("2. AI Risk Model", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = BrandPurple)
                                        Text("ML Symptom & Risk Scoring", fontSize = 10.5.sp, color = Color(0xFF546E7A))
                                    }
                                }
                                Icon(Icons.Default.ArrowDownward, contentDescription = null, tint = BrandPurple, modifier = Modifier.size(14.dp).align(Alignment.CenterHorizontally))

                                Surface(shape = RoundedCornerShape(8.dp), color = Color.White, border = BorderStroke(1.dp, Color(0xFFE1BEE7)), modifier = Modifier.fillMaxWidth()) {
                                    Column(modifier = Modifier.padding(10.dp)) {
                                        Text("3. Risk Stratification", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = BrandPurple)
                                        Text("High / Medium / Low Categories", fontSize = 10.5.sp, color = Color(0xFF546E7A))
                                    }
                                }
                                Icon(Icons.Default.ArrowDownward, contentDescription = null, tint = BrandPurple, modifier = Modifier.size(14.dp).align(Alignment.CenterHorizontally))

                                Surface(shape = RoundedCornerShape(8.dp), color = Color.White, border = BorderStroke(1.dp, Color(0xFFE1BEE7)), modifier = Modifier.fillMaxWidth()) {
                                    Column(modifier = Modifier.padding(10.dp)) {
                                        Text("4. ASHA Decision Support", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = BrandPurple)
                                        Text("Doorstep Review or PHC Referral", fontSize = 10.5.sp, color = Color(0xFF546E7A))
                                    }
                                }
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(16.dp))

                    Button(
                        onClick = onSignInClick,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(46.dp),
                        shape = RoundedCornerShape(14.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = BrandPurple)
                    ) {
                        Text("Explore AI Health Risk →", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = Color.White)
                    }
                }
            }

            Spacer(modifier = Modifier.height(32.dp))

            // -------------------------------------------------------------
            // ENGINEERED FOR MODERN FIELD OPERATIONS (FEATURES GRID)
            // -------------------------------------------------------------
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Surface(
                    shape = RoundedCornerShape(20.dp),
                    color = Color(0xFFE3F2FD),
                    border = BorderStroke(1.dp, Color(0xFFBBDEFB))
                ) {
                    Text(
                        text = "⚡ Integrated Digital Tools",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = BrandBlue,
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                    )
                }

                Spacer(modifier = Modifier.height(8.dp))

                Text(
                    text = "Engineered for Modern Field Operations",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = BrandNavy,
                    textAlign = TextAlign.Center
                )

                Text(
                    text = "A comprehensive set of digital tools tailored for rural sub-centers",
                    fontSize = 11.5.sp,
                    color = Color(0xFF546E7A),
                    textAlign = TextAlign.Center
                )

                Spacer(modifier = Modifier.height(16.dp))

                // MINI CARDS GRID
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                        MiniToolCard(title = "Secure Records", icon = Icons.Default.Lock, color = BrandBlue, modifier = Modifier.weight(1f))
                        MiniToolCard(title = "AI Screening", icon = Icons.Default.Psychology, color = BrandPurple, modifier = Modifier.weight(1f))
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                        MiniToolCard(title = "Offline Entry", icon = Icons.Default.WifiOff, color = BrandOrange, modifier = Modifier.weight(1f))
                        MiniToolCard(title = "Home Visits", icon = Icons.Default.HomeWork, color = BrandGreen, modifier = Modifier.weight(1f))
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                        MiniToolCard(title = "Follow-ups", icon = Icons.Default.Event, color = BrandPink, modifier = Modifier.weight(1f))
                        MiniToolCard(title = "Real-time Analytics", icon = Icons.Default.TrendingUp, color = BrandTeal, modifier = Modifier.weight(1f))
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                        MiniToolCard(title = "Reports & PDF", icon = Icons.Default.Description, color = Color(0xFF009688), modifier = Modifier.weight(1f))
                        MiniToolCard(title = "Offline Sync", icon = Icons.Default.Sync, color = BrandOrange, modifier = Modifier.weight(1f))
                    }
                }
            }

            Spacer(modifier = Modifier.height(32.dp))

            // -------------------------------------------------------------
            // PLATFORM OVERVIEW & IMPLEMENTED MODULES
            // -------------------------------------------------------------
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
                shape = RoundedCornerShape(20.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Color(0xFFE0E0E0)),
                shadowElevation = 4.dp
            ) {
                Column(modifier = Modifier.padding(20.dp)) {
                    Surface(shape = RoundedCornerShape(10.dp), color = Color(0xFFE3F2FD)) {
                        Text("Platform Overview", fontSize = 10.5.sp, fontWeight = FontWeight.Bold, color = BrandBlue, modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp))
                    }

                    Spacer(modifier = Modifier.height(8.dp))

                    Text("Empowering Accredited Social Health Activists", fontSize = 17.sp, fontWeight = FontWeight.ExtraBold, color = BrandNavy)

                    Spacer(modifier = Modifier.height(6.dp))

                    Text(
                        text = "ASHA EHR Companion is a digital healthcare management platform designed to support ASHA workers in maintaining patient records, monitoring maternal and child health, tracking vaccinations, and conducting field doorstep visits.",
                        fontSize = 12.sp,
                        color = Color(0xFF455A64),
                        lineHeight = 17.sp
                    )

                    Spacer(modifier = Modifier.height(18.dp))

                    Text("Implemented Platform Modules:", fontSize = 13.5.sp, fontWeight = FontWeight.Bold, color = BrandNavy)

                    Spacer(modifier = Modifier.height(8.dp))

                    FlowRow(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        val modules = listOf(
                            "Patient Management", "Maternal Health & ANC", "Child Growth & Nutrition",
                            "Immunization Roster", "Home Visits & Follow-up", "AI Health Risk Screening",
                            "Reports & CSV Exports", "Offline Synchronization"
                        )
                        modules.forEach { mod ->
                            Surface(
                                shape = RoundedCornerShape(8.dp),
                                color = Color(0xFFF1F8E9),
                                border = BorderStroke(0.5.dp, Color(0xFFDCEDC8))
                            ) {
                                Text("✓ $mod", fontSize = 11.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF33691E), modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp))
                            }
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(32.dp))

            // -------------------------------------------------------------
            // TECHNOLOGY SHOWCASE
            // -------------------------------------------------------------
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Surface(
                    shape = RoundedCornerShape(20.dp),
                    color = Color(0xFFE8F5E9),
                    border = BorderStroke(1.dp, Color(0xFFA5D6A7))
                ) {
                    Text(
                        text = "💻 Engineering Showcase",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = BrandGreen,
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                    )
                }

                Spacer(modifier = Modifier.height(8.dp))

                Text(
                    text = "Technology Behind the Platform",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = BrandNavy,
                    textAlign = TextAlign.Center
                )

                Text(
                    text = "Built using modern web and mobile standards as a Final Year Engineering Project",
                    fontSize = 11.5.sp,
                    color = Color(0xFF546E7A),
                    textAlign = TextAlign.Center
                )

                Spacer(modifier = Modifier.height(16.dp))

                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    TechShowcaseCard(title = "React & Android Compose", desc = "Responsive Jetpack Compose UI & React SPA frontend interfaces.", icon = Icons.Default.Code, color = BrandBlue, modifier = Modifier.fillMaxWidth())
                    TechShowcaseCard(title = "FastAPI Backend", desc = "Python REST API delivering fast JSON payloads, MongoDB pipelines, and OTP auth.", icon = Icons.Default.Dns, color = BrandGreen, modifier = Modifier.fillMaxWidth())
                    TechShowcaseCard(title = "MongoDB Database", desc = "Document database storing patient records, ANC visits, and home visits.", icon = Icons.Default.Storage, color = BrandTeal, modifier = Modifier.fillMaxWidth())
                    TechShowcaseCard(title = "AI/ML Risk Scoring", desc = "Clinical decision-support algorithms prioritizing high-risk cases.", icon = Icons.Default.Psychology, color = BrandPurple, modifier = Modifier.fillMaxWidth())
                    TechShowcaseCard(title = "JWT Authentication", desc = "Secure token-based user authentication protecting sessions.", icon = Icons.Default.Lock, color = BrandNavy, modifier = Modifier.fillMaxWidth())
                    TechShowcaseCard(title = "Offline Synchronization", desc = "Background sync queue engine enabling uninterrupted offline data entry.", icon = Icons.Default.Sync, color = BrandOrange, modifier = Modifier.fillMaxWidth())
                }
            }

            Spacer(modifier = Modifier.height(32.dp))

            // -------------------------------------------------------------
            // FULL WEB-STYLE RICH FOOTER
            // -------------------------------------------------------------
            Surface(
                modifier = Modifier.fillMaxWidth(),
                color = Color(0xFF0A192F)
            ) {
                Column(
                    modifier = Modifier.padding(24.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Surface(
                            modifier = Modifier.size(36.dp),
                            shape = CircleShape,
                            color = Color(0xFF1E3A5F)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(Icons.Default.Favorite, contentDescription = null, tint = Color(0xFF64B5F6), modifier = Modifier.size(20.dp))
                            }
                        }
                        Spacer(modifier = Modifier.width(10.dp))
                        Column {
                            Text("ASHA EHR Companion", fontSize = 16.sp, fontWeight = FontWeight.ExtraBold, color = Color.White)
                            Text("Rural Health • Digital Future", fontSize = 11.sp, color = Color(0xFF64B5F6))
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    Text(
                        text = "Empowering Accredited Social Health Activists (ASHA) with secure, AI-powered, and offline-capable digital healthcare management tools for rural communities.",
                        fontSize = 11.5.sp,
                        color = Color(0xFF90A4AE),
                        textAlign = TextAlign.Center,
                        lineHeight = 16.sp
                    )

                    Spacer(modifier = Modifier.height(20.dp))

                    // FOOTER BUTTONS (Help Center + Sign In)
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Button(
                            onClick = { showHelpModal = true },
                            modifier = Modifier
                                .weight(1f)
                                .height(44.dp),
                            shape = RoundedCornerShape(12.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF1E3A5F))
                        ) {
                            Icon(Icons.AutoMirrored.Filled.HelpOutline, contentDescription = null, tint = Color.White, modifier = Modifier.size(15.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Help Center", fontSize = 12.5.sp, fontWeight = FontWeight.Bold, color = Color.White)
                        }

                        Button(
                            onClick = onSignInClick,
                            modifier = Modifier
                                .weight(1f)
                                .height(44.dp),
                            shape = RoundedCornerShape(12.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = BrandBlue)
                        ) {
                            Icon(Icons.Default.Lock, contentDescription = null, tint = Color.White, modifier = Modifier.size(15.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Sign In", fontSize = 12.5.sp, fontWeight = FontWeight.Bold, color = Color.White)
                        }
                    }

                    Spacer(modifier = Modifier.height(20.dp))

                    // TECH STACK BADGES
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                        color = Color(0xFF112240)
                    ) {
                        Column(
                            modifier = Modifier.padding(12.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Text("<> TECHNOLOGY STACK:", fontSize = 10.5.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF8892B0))
                            Spacer(modifier = Modifier.height(8.dp))
                            FlowRow(
                                horizontalArrangement = Arrangement.Center,
                                verticalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                val techPills = listOf("React", "FastAPI", "MongoDB", "AI/ML", "Offline Sync", "JWT Auth")
                                techPills.forEach { t ->
                                    Surface(shape = RoundedCornerShape(6.dp), color = Color(0xFF1D3557)) {
                                        Text(t, fontSize = 10.sp, color = Color(0xFF64B5F6), fontWeight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp))
                                    }
                                }
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(20.dp))

                    HorizontalDivider(color = Color(0xFF1E3A5F))

                    Spacer(modifier = Modifier.height(16.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Surface(shape = RoundedCornerShape(6.dp), color = BrandBlue) {
                            Text("Version 1.0", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Color.White, modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp))
                        }
                        Text("Developed as a Final Year Engineering Project", fontSize = 10.sp, color = Color(0xFF8892B0))
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    Text(
                        text = "© 2026 ASHA EHR Companion • Rural Healthcare Innovation",
                        fontSize = 10.5.sp,
                        color = Color(0xFF78909C),
                        textAlign = TextAlign.Center
                    )
                }
            }
        }
    }

    // HELP CENTER MODAL DIALOG
    if (showHelpModal) {
        AlertDialog(
            onDismissRequest = { showHelpModal = false },
            title = {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.AutoMirrored.Filled.HelpOutline, contentDescription = null, tint = BrandBlue, modifier = Modifier.size(22.dp))
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Help Center & Information", fontWeight = FontWeight.Bold, fontSize = 16.sp, color = BrandNavy)
                }
            },
            text = {
                Column(
                    modifier = Modifier.verticalScroll(rememberScrollState()),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text("Welcome to ASHA EHR Companion", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, color = BrandBlue)
                    Text("This platform supports ASHA health workers in managing village health rosters, maternal ANC checks, child growth monitoring, vaccine schedules, and field visits.", fontSize = 12.5.sp, color = Color(0xFF37474F))

                    HorizontalDivider()

                    Text("Features Overview:", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = BrandNavy)
                    Text("• Offline First Sync: Work without internet, data syncs when online.", fontSize = 12.sp, color = Color(0xFF546E7A))
                    Text("• AI Health Risk Screening: Clinical decision assist.", fontSize = 12.sp, color = Color(0xFF546E7A))
                    Text("• Secure Authentication: Registered email OTP recovery.", fontSize = 12.sp, color = Color(0xFF546E7A))

                    Spacer(modifier = Modifier.height(6.dp))
                    Text("Need Support?", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = BrandNavy)
                    Text("Contact District Health Officer or Administrator for account registration.", fontSize = 12.sp, color = Color(0xFF546E7A))
                }
            },
            confirmButton = {
                Button(
                    onClick = { showHelpModal = false },
                    colors = ButtonDefaults.buttonColors(containerColor = BrandBlue)
                ) {
                    Text("Close Help")
                }
            }
        )
    }
}
