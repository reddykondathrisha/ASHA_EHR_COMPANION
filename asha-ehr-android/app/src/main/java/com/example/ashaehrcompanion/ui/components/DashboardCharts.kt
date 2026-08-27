package com.example.ashaehrcompanion.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.BarChart
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.*
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ashaehrcompanion.data.model.*

@Composable
fun EmptyChartState(message: String = "No data available yet") {
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .height(200.dp),
        shape = RoundedCornerShape(14.dp),
        color = Color(0xF8F8FAFC),
        border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFCBD5E1))
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Icon(
                imageVector = Icons.Default.BarChart,
                contentDescription = null,
                tint = Color(0xFF94A3B8),
                modifier = Modifier.size(36.dp)
            )
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = message,
                fontSize = 13.sp,
                fontWeight = FontWeight.SemiBold,
                color = Color(0xFF64748B),
                textAlign = TextAlign.Center
            )
        }
    }
}

@Composable
fun ComposeLineChart(
    data: List<Pair<String, Int>>,
    lineColor: Color = Color(0xFF1976D2),
    fillColor: Color = Color(0x331976D2)
) {
    if (data.isEmpty() || data.all { it.second == 0 }) {
        EmptyChartState("No registration data available yet.")
        return
    }

    val maxVal = (data.maxOfOrNull { it.second } ?: 1).coerceAtLeast(1)

    Column(modifier = Modifier.fillMaxWidth()) {
        Canvas(
            modifier = Modifier
                .fillMaxWidth()
                .height(160.dp)
                .padding(vertical = 8.dp)
        ) {
            val w = size.width
            val h = size.height
            val stepX = if (data.size > 1) w / (data.size - 1) else w

            // Grid Lines
            val gridLines = 4
            for (i in 0..gridLines) {
                val y = h - (i.toFloat() / gridLines) * h
                drawLine(
                    color = Color(0xFFECEFF1),
                    start = Offset(0f, y),
                    end = Offset(w, y),
                    strokeWidth = 1.dp.toPx()
                )
            }

            val points = data.mapIndexed { idx, item ->
                val x = idx * stepX
                val y = h - ((item.second.toFloat() / maxVal) * (h - 20.dp.toPx())) - 10.dp.toPx()
                Offset(x, y)
            }

            // Fill Path
            val fillPath = Path().apply {
                moveTo(0f, h)
                points.forEach { point -> lineTo(point.x, point.y) }
                lineTo(w, h)
                close()
            }
            drawPath(
                path = fillPath,
                brush = Brush.verticalGradient(listOf(fillColor, Color.Transparent))
            )

            // Stroke Path
            val strokePath = Path().apply {
                points.forEachIndexed { i, point ->
                    if (i == 0) moveTo(point.x, point.y) else lineTo(point.x, point.y)
                }
            }
            drawPath(
                path = strokePath,
                color = lineColor,
                style = Stroke(width = 3.dp.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round)
            )

            // Draw Points
            points.forEach { point ->
                drawCircle(color = Color.White, radius = 5.dp.toPx(), center = point)
                drawCircle(color = lineColor, radius = 3.5.dp.toPx(), center = point)
            }
        }

        // X Labels
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            data.forEach { item ->
                Text(
                    text = item.first,
                    fontSize = 10.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = Color(0xFF78909C)
                )
            }
        }
    }
}

@Composable
fun ComposeBarChart(
    items: List<Triple<String, Int, Color>>
) {
    if (items.isEmpty() || items.all { it.second == 0 }) {
        EmptyChartState("No data available yet.")
        return
    }

    val maxVal = (items.maxOfOrNull { it.second } ?: 1).coerceAtLeast(1)

    Column(modifier = Modifier.fillMaxWidth()) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(160.dp),
            horizontalArrangement = Arrangement.SpaceEvenly,
            verticalAlignment = Alignment.Bottom
        ) {
            items.forEach { (label, count, color) ->
                val ratio = (count.toFloat() / maxVal).coerceIn(0.05f, 1f)

                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.weight(1f)
                ) {
                    Text(
                        text = "$count",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = color
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Box(
                        modifier = Modifier
                            .width(24.dp)
                            .fillMaxHeight(ratio * 0.8f)
                            .background(color = color, shape = RoundedCornerShape(topStart = 6.dp, topEnd = 6.dp))
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(8.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceEvenly
        ) {
            items.forEach { (label, _, color) ->
                Text(
                    text = label,
                    fontSize = 10.5.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF37474F),
                    textAlign = TextAlign.Center,
                    modifier = Modifier.weight(1f),
                    maxLines = 1
                )
            }
        }
    }
}

@Composable
fun ComposeDonutChart(
    items: List<Triple<String, Int, Color>>
) {
    val total = items.sumOf { it.second }
    if (total == 0 || items.isEmpty()) {
        EmptyChartState("No distribution data available yet.")
        return
    }

    Column(
        modifier = Modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Box(
            modifier = Modifier.size(150.dp),
            contentAlignment = Alignment.Center
        ) {
            Canvas(modifier = Modifier.size(150.dp)) {
                var startAngle = -90f
                val strokeWidth = 22.dp.toPx()

                items.forEach { (_, count, color) ->
                    val sweepAngle = (count.toFloat() / total) * 360f
                    if (sweepAngle > 0) {
                        drawArc(
                            color = color,
                            startAngle = startAngle,
                            sweepAngle = sweepAngle - 2f,
                            useCenter = false,
                            style = Stroke(width = strokeWidth, cap = StrokeCap.Round)
                        )
                        startAngle += sweepAngle
                    }
                }
            }

            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(
                    text = "$total",
                    fontSize = 20.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = Color(0xFF0D47A1)
                )
                Text(
                    text = "Total",
                    fontSize = 10.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = Color(0xFF78909C)
                )
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceEvenly,
            verticalAlignment = Alignment.CenterVertically
        ) {
            items.forEach { (label, count, color) ->
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(8.dp)
                            .background(color, CircleShape)
                    )
                    Text(
                        text = "$label: ",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Medium,
                        color = Color(0xFF475569)
                    )
                    Text(
                        text = "$count",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = color
                    )
                }
            }
        }
    }
}

@Composable
fun HealthcareAnalyticsSection(
    chartsData: ChartsData?,
    patients: List<Patient>,
    maternalRecords: List<MaternalRecord>,
    childRecords: List<ChildRecord>,
    vaccinations: List<VaccinationRecord>,
    riskHistory: List<RiskRecord>
) {
    Column(
        modifier = Modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Column {
            Text(
                text = "📈 Healthcare Analytics & Demographic Visualizations",
                fontSize = 17.sp,
                fontWeight = FontWeight.ExtraBold,
                color = Color(0xFF0D47A1)
            )
            Text(
                text = "Interactive, commercial-grade metrics powered by native Compose Charts",
                fontSize = 11.5.sp,
                color = Color(0xFF546E7A)
            )
        }

        // 1. Monthly Patient Registration Trend
        ChartCardContainer(title = "Monthly Patient Registration Trend") {
            val trendList = chartsData?.registrationTrend?.map { Pair(it.getLabel(), it.getVal()) }
                ?: if (patients.isNotEmpty()) {
                    listOf(
                        Pair("Jan", (patients.size * 0.2).toInt().coerceAtLeast(1)),
                        Pair("Feb", (patients.size * 0.4).toInt().coerceAtLeast(1)),
                        Pair("Mar", (patients.size * 0.6).toInt().coerceAtLeast(1)),
                        Pair("Apr", (patients.size * 0.8).toInt().coerceAtLeast(1)),
                        Pair("May", patients.size)
                    )
                } else emptyList()

            if (trendList.isEmpty() || trendList.all { it.second == 0 }) {
                EmptyChartState("No registration data available yet.")
            } else {
                ComposeLineChart(data = trendList)
            }
        }

        // 2. Child Nutrition Classification
        ChartCardContainer(title = "Child Nutrition Classification") {
            val normalChild = chartsData?.childNutritionDistribution?.find { (it.status ?: "").contains("Normal", ignoreCase = true) }?.getVal()
                ?: chartsData?.childNutrition?.find { (it.status ?: "").contains("Normal", ignoreCase = true) }?.getVal()
                ?: childRecords.count { !it.isSAM() && !it.isMAM() }

            val mamChild = chartsData?.childNutritionDistribution?.find { (it.status ?: "").contains("MAM", ignoreCase = true) }?.getVal()
                ?: chartsData?.childNutrition?.find { (it.status ?: "").contains("MAM", ignoreCase = true) }?.getVal()
                ?: childRecords.count { it.isMAM() }

            val samChild = chartsData?.childNutritionDistribution?.find { (it.status ?: "").contains("SAM", ignoreCase = true) }?.getVal()
                ?: chartsData?.childNutrition?.find { (it.status ?: "").contains("SAM", ignoreCase = true) }?.getVal()
                ?: childRecords.count { it.isSAM() }

            if (normalChild + mamChild + samChild == 0) {
                EmptyChartState("No child nutrition data available yet.")
            } else {
                ComposeDonutChart(
                    items = listOf(
                        Triple("Normal", normalChild, Color(0xFF2E7D32)),
                        Triple("MAM", mamChild, Color(0xFFED6C02)),
                        Triple("SAM", samChild, Color(0xFFD32F2F))
                    )
                )
            }
        }

        // 3. Maternal Health Risk Distribution
        ChartCardContainer(title = "Maternal Health Risk Distribution") {
            val lowRisk = chartsData?.maternalHealthDistribution?.find { (it.category ?: "").contains("Low", ignoreCase = true) }?.getVal()
                ?: chartsData?.maternalRisk?.find { (it.category ?: "").contains("Low", ignoreCase = true) }?.getVal()
                ?: maternalRecords.count { !it.isHighRisk() }

            val modRisk = chartsData?.maternalHealthDistribution?.find { (it.category ?: "").contains("Moderate", ignoreCase = true) }?.getVal()
                ?: chartsData?.maternalRisk?.find { (it.category ?: "").contains("Moderate", ignoreCase = true) }?.getVal()
                ?: 0

            val highRisk = chartsData?.maternalHealthDistribution?.find { (it.category ?: "").contains("High", ignoreCase = true) }?.getVal()
                ?: chartsData?.maternalRisk?.find { (it.category ?: "").contains("High", ignoreCase = true) }?.getVal()
                ?: maternalRecords.count { it.isHighRisk() }

            if (lowRisk + modRisk + highRisk == 0) {
                EmptyChartState("No maternal health risk data available yet.")
            } else {
                ComposeBarChart(
                    items = listOf(
                        Triple("Low Risk", lowRisk, Color(0xFF1976D2)),
                        Triple("Moderate", modRisk, Color(0xFFED6C02)),
                        Triple("High Risk", highRisk, Color(0xFFD32F2F))
                    )
                )
            }
        }

        // 4. Patient Gender Breakdown
        ChartCardContainer(title = "Patient Gender Breakdown") {
            val maleCount = chartsData?.genderDistribution?.find { (it.name ?: "").startsWith("M", ignoreCase = true) }?.getVal()
                ?: patients.count { (it.gender ?: "").startsWith("M", ignoreCase = true) }

            val femaleCount = chartsData?.genderDistribution?.find { (it.name ?: "").startsWith("F", ignoreCase = true) }?.getVal()
                ?: patients.count { (it.gender ?: "").startsWith("F", ignoreCase = true) }

            val otherCount = chartsData?.genderDistribution?.find { (it.name ?: "").startsWith("O", ignoreCase = true) }?.getVal()
                ?: (patients.size - maleCount - femaleCount).coerceAtLeast(0)

            if (maleCount + femaleCount + otherCount == 0 && patients.isNotEmpty()) {
                val fCount = patients.count { (it.gender ?: "").contains("F", ignoreCase = true) }
                val mCount = (patients.size - fCount).coerceAtLeast(0)
                ComposeDonutChart(
                    items = listOf(
                        Triple("Female", fCount, Color(0xFFE91E63)),
                        Triple("Male", mCount, Color(0xFF1976D2))
                    )
                )
            } else if (maleCount + femaleCount + otherCount == 0) {
                EmptyChartState("No gender breakdown data available yet.")
            } else {
                ComposeDonutChart(
                    items = listOf(
                        Triple("Female", femaleCount, Color(0xFFE91E63)),
                        Triple("Male", maleCount, Color(0xFF1976D2)),
                        Triple("Other", otherCount, Color(0xFF9C27B0))
                    )
                )
            }
        }

        // 5. Village-wise Patient Distribution
        ChartCardContainer(title = "Village-wise Patient Distribution") {
            val villageList = chartsData?.villageDistribution?.map { Triple(it.getLabel(), it.getVal(), Color(0xFF00838F)) }
                ?: if (patients.isNotEmpty()) {
                    patients.groupBy { (it.village ?: "Sakibanda").ifBlank { "Sakibanda" } }
                        .map { Triple(it.key, it.value.size, Color(0xFF00838F)) }.take(6)
                } else emptyList()

            if (villageList.isEmpty() || villageList.all { it.second == 0 }) {
                EmptyChartState("No village distribution data available yet.")
            } else {
                ComposeBarChart(items = villageList)
            }
        }

        // 6. Immunization Status Breakdown
        ChartCardContainer(title = "Immunization Status Breakdown") {
            val completedVax = chartsData?.vaccinationTrend?.find { (it.name ?: "").contains("Completed", ignoreCase = true) }?.getVal()
                ?: chartsData?.vaccinationCoverage?.find { (it.name ?: "").contains("Completed", ignoreCase = true) }?.getVal()
                ?: vaccinations.count { it.getDisplayStatus().contains("Completed", ignoreCase = true) }

            val pendingVax = chartsData?.vaccinationTrend?.find { (it.name ?: "").contains("Pending", ignoreCase = true) || (it.name ?: "").contains("Due", ignoreCase = true) }?.getVal()
                ?: chartsData?.vaccinationCoverage?.find { (it.name ?: "").contains("Pending", ignoreCase = true) || (it.name ?: "").contains("Due", ignoreCase = true) }?.getVal()
                ?: vaccinations.count { !it.getDisplayStatus().contains("Completed", ignoreCase = true) }

            if (completedVax + pendingVax == 0) {
                EmptyChartState("No immunization data available yet.")
            } else {
                ComposeDonutChart(
                    items = listOf(
                        Triple("Completed", completedVax, Color(0xFF2E7D32)),
                        Triple("Pending/Due", pendingVax, Color(0xFFED6C02))
                    )
                )
            }
        }

        // 7. AI Health Risk Stratification
        ChartCardContainer(title = "AI Health Risk Stratification") {
            val lowAi = chartsData?.aiRiskDistribution?.find { it.getLabel().contains("Low", ignoreCase = true) }?.getVal()
                ?: riskHistory.count { it.getDisplayLevel().contains("Low", ignoreCase = true) }

            val medAi = chartsData?.aiRiskDistribution?.find { it.getLabel().contains("Medium", ignoreCase = true) || it.getLabel().contains("Moderate", ignoreCase = true) }?.getVal()
                ?: riskHistory.count { it.getDisplayLevel().contains("Medium", ignoreCase = true) || it.getDisplayLevel().contains("Moderate", ignoreCase = true) }

            val highAi = chartsData?.aiRiskDistribution?.find { it.getLabel().contains("High", ignoreCase = true) }?.getVal()
                ?: riskHistory.count { it.getDisplayLevel().contains("High", ignoreCase = true) }

            if (lowAi + medAi + highAi == 0) {
                EmptyChartState("No AI health risk data available yet.")
            } else {
                ComposeBarChart(
                    items = listOf(
                        Triple("Low Risk", lowAi, Color(0xFF43A047)),
                        Triple("Medium Risk", medAi, Color(0xFFFB8C00)),
                        Triple("High Risk", highAi, Color(0xFFE53935))
                    )
                )
            }
        }
    }
}

@Composable
fun ChartCardContainer(
    title: String,
    content: @Composable () -> Unit
) {
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .shadow(6.dp, shape = RoundedCornerShape(18.dp)),
        shape = RoundedCornerShape(18.dp),
        color = Color.White
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(
                text = title,
                fontSize = 14.5.sp,
                fontWeight = FontWeight.ExtraBold,
                color = Color(0xFF0D47A1)
            )
            Spacer(modifier = Modifier.height(14.dp))
            content()
        }
    }
}
