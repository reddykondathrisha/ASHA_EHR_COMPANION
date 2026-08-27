package com.example.ashaehrcompanion.ui.screens

import android.widget.Toast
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
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ashaehrcompanion.data.repository.AshaRepository
import com.example.ashaehrcompanion.ui.theme.*
import com.example.ashaehrcompanion.viewmodel.AshaViewModel
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

val ForgotBlue = Color(0xFF0D47A1)
val ForgotPrimary = Color(0xFF1976D2)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ForgotPasswordScreen(
    viewModel: AshaViewModel,
    onBackToLogin: () -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val repository = remember { AshaRepository(tokenManager = viewModel.tokenManager) }

    // Step state: "request" | "verify" | "reset"
    var step by remember { mutableStateOf("request") }

    var identity by remember { mutableStateOf("") }
    var otpCode by remember { mutableStateOf("") }
    var newPassword by remember { mutableStateOf("") }
    var confirmPassword by remember { mutableStateOf("") }
    var resetToken by remember { mutableStateOf("") }
    var maskedEmail by remember { mutableStateOf("") }

    var showNewPassword by remember { mutableStateOf(false) }
    var showConfirmPassword by remember { mutableStateOf(false) }

    var loading by remember { mutableStateOf(false) }
    var resendCooldown by remember { mutableIntStateOf(0) }
    var errorMsg by remember { mutableStateOf<String?>(null) }
    var successMsg by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(resendCooldown) {
        if (resendCooldown > 0) {
            delay(1000L)
            resendCooldown -= 1
        }
    }

    fun handleResendOtp() {
        if (resendCooldown > 0 || loading) return
        val cleanIdentity = identity.trim()
        if (cleanIdentity.isEmpty()) return
        errorMsg = null
        successMsg = null
        loading = true
        scope.launch {
            val result = repository.requestForgotPassword(cleanIdentity)
            result.onSuccess { body ->
                successMsg = (body["message"] as? String) ?: "New verification code (OTP) sent to your registered email."
                resendCooldown = 30
            }.onFailure { err ->
                errorMsg = err.message ?: "Failed to resend verification code."
            }
            loading = false
        }
    }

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
        // FULL-SCREEN AMBIENT GLOW SPOTS & HEALTHCARE BG CURVES
        Canvas(modifier = Modifier.fillMaxSize()) {
            val width = size.width
            val height = size.height

            // Top Right Glow Spot (#1976D2)
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(Color(0x1A1976D2), Color.Transparent),
                    center = androidx.compose.ui.geometry.Offset(width * 0.9f, 0f),
                    radius = width * 0.6f
                ),
                center = androidx.compose.ui.geometry.Offset(width * 0.9f, 0f),
                radius = width * 0.6f
            )

            // Bottom Wavy Background Curve
            val path1 = Path().apply {
                moveTo(0f, height * 0.75f)
                quadraticTo(width * 0.35f, height * 0.65f, width * 0.7f, height * 0.72f)
                quadraticTo(width * 0.85f, height * 0.75f, width, height * 0.7f)
                lineTo(width, height)
                lineTo(0f, height)
                close()
            }
            drawPath(path = path1, color = Color(0x33BBDEFB))
        }

        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 16.dp, vertical = 20.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            // TOP FLOATING BACK TO HOME BUTTON
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 12.dp),
                horizontalArrangement = Arrangement.Start
            ) {
                Surface(
                    onClick = onBackToLogin,
                    shape = RoundedCornerShape(12.dp),
                    color = Color(0xE6FFFFFF),
                    border = BorderStroke(1.dp, Color(0xD9FFFFFF)),
                    shadowElevation = 4.dp,
                    modifier = Modifier.clip(RoundedCornerShape(12.dp))
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = "Back to Home",
                            tint = Color(0xFF1565C0),
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(
                            text = "Back to Home",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF1565C0)
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            // CENTERED GLASSMORPHISM CARD matching Web App
            Surface(
                modifier = Modifier
                    .widthIn(max = 470.dp)
                    .fillMaxWidth()
                    .shadow(
                        elevation = 18.dp,
                        shape = RoundedCornerShape(24.dp),
                        spotColor = Color(0x240D47A1),
                        ambientColor = Color(0x1A0D47A1)
                    ),
                shape = RoundedCornerShape(24.dp),
                color = Color(0xEAFFFFFF),
                border = BorderStroke(1.dp, Color(0xF2FFFFFF))
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 24.dp, vertical = 32.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    // KEY ICON BADGE
                    Surface(
                        modifier = Modifier.size(52.dp),
                        shape = RoundedCornerShape(14.dp),
                        color = Color(0xFFFFF3E0),
                        shadowElevation = 2.dp
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(
                                imageVector = Icons.Default.VpnKey,
                                contentDescription = "Key Icon",
                                tint = Color(0xFFED6C02),
                                modifier = Modifier.size(26.dp)
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    Text(
                        text = "ASHA EHR Companion",
                        fontSize = 18.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = ForgotBlue,
                        letterSpacing = (-0.4).sp
                    )

                    Text(
                        text = "Electronic Health Record System",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFF546E7A)
                    )

                    Spacer(modifier = Modifier.height(20.dp))

                    Text(
                        text = when (step) {
                            "verify" -> "Verify OTP Code"
                            "reset" -> "Set New Password"
                            else -> "Forgot Password"
                        },
                        fontSize = 22.sp,
                        fontWeight = FontWeight.Bold,
                        color = ForgotBlue,
                        textAlign = TextAlign.Center
                    )

                    Spacer(modifier = Modifier.height(4.dp))

                    Text(
                        text = when (step) {
                            "verify" -> "Enter the 6-digit OTP code sent to ${maskedEmail.ifBlank { "your registered email" }}."
                            "reset" -> "Enter your new password below to regain secure account access."
                            else -> "Enter your Worker ID or Registered Email to receive an OTP code."
                        },
                        fontSize = 13.sp,
                        color = Color(0xFF546E7A),
                        textAlign = TextAlign.Center,
                        lineHeight = 18.sp
                    )

                    Spacer(modifier = Modifier.height(20.dp))

                    // Notifications Display
                    errorMsg?.let { err ->
                        Surface(
                            shape = RoundedCornerShape(10.dp),
                            color = Color(0xFFFFEBEE),
                            border = BorderStroke(1.dp, Color(0xFFFFCDD2)),
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(bottom = 14.dp)
                        ) {
                            Text(err, fontSize = 12.sp, color = Color(0xFFD32F2F), fontWeight = FontWeight.Bold, modifier = Modifier.padding(10.dp))
                        }
                    }

                    successMsg?.let { succ ->
                        Surface(
                            shape = RoundedCornerShape(10.dp),
                            color = Color(0xFFE8F5E9),
                            border = BorderStroke(1.dp, Color(0xFFA5D6A7)),
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(bottom = 14.dp)
                        ) {
                            Text(succ, fontSize = 12.sp, color = Color(0xFF2E7D32), fontWeight = FontWeight.Bold, modifier = Modifier.padding(10.dp))
                        }
                    }

                    // STEP 1: REQUEST OTP
                    if (step == "request") {
                        Column(modifier = Modifier.fillMaxWidth()) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(Icons.Default.Badge, contentDescription = null, tint = ForgotPrimary, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("Worker ID or Registered Email", fontSize = 13.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF37474F))
                                Text(" *", fontSize = 13.sp, color = Color(0xFFD32F2F), fontWeight = FontWeight.Bold)
                            }

                            Spacer(modifier = Modifier.height(6.dp))

                            OutlinedTextField(
                                value = identity,
                                onValueChange = { identity = it },
                                placeholder = { Text("e.g. ASH-1001 or radhika@nhm.gov.in", fontSize = 13.5.sp, color = Color(0xFF90A4AE)) },
                                modifier = Modifier.fillMaxWidth(),
                                shape = RoundedCornerShape(8.dp),
                                singleLine = true
                            )

                            Spacer(modifier = Modifier.height(18.dp))

                            Button(
                                onClick = {
                                    val cleanIdentity = identity.trim()
                                    if (cleanIdentity.isEmpty()) {
                                        errorMsg = "Please enter your Worker ID or Registered Email."
                                        return@Button
                                    }
                                    errorMsg = null
                                    successMsg = null
                                    loading = true
                                    scope.launch {
                                        val result = repository.requestForgotPassword(cleanIdentity)
                                        result.onSuccess { body ->
                                            maskedEmail = (body["maskedEmail"] as? String) ?: cleanIdentity
                                            successMsg = (body["message"] as? String) ?: "Verification code (OTP) sent to your registered email."
                                            step = "verify"
                                            resendCooldown = 30
                                        }.onFailure { err ->
                                            errorMsg = err.message ?: "Failed to send verification code."
                                        }
                                        loading = false
                                    }
                                },
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(50.dp),
                                shape = RoundedCornerShape(14.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = ForgotPrimary),
                                enabled = !loading
                            ) {
                                if (loading) {
                                    CircularProgressIndicator(modifier = Modifier.size(18.dp), color = Color.White)
                                } else {
                                    Icon(Icons.Default.Email, contentDescription = null, tint = Color.White, modifier = Modifier.size(16.dp))
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text("Send Verification Code (OTP)", fontSize = 14.sp, fontWeight = FontWeight.ExtraBold, color = Color.White)
                                }
                            }
                        }
                    }

                    // STEP 2: VERIFY OTP
                    if (step == "verify") {
                        Column(modifier = Modifier.fillMaxWidth()) {
                            OutlinedTextField(
                                value = otpCode,
                                onValueChange = { otpCode = it.filter { char -> char.isDigit() }.take(6) },
                                label = { Text("6-Digit Verification Code (OTP) *") },
                                placeholder = { Text("Enter 6-digit code...") },
                                modifier = Modifier.fillMaxWidth(),
                                shape = RoundedCornerShape(8.dp),
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                                singleLine = true
                            )

                            Spacer(modifier = Modifier.height(4.dp))

                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.End,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                TextButton(
                                    onClick = { handleResendOtp() },
                                    enabled = resendCooldown == 0 && !loading
                                ) {
                                    Icon(Icons.Default.Refresh, contentDescription = null, modifier = Modifier.size(14.dp))
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Text(
                                        text = if (resendCooldown > 0) "Resend OTP in ${resendCooldown}s" else "Resend OTP Code",
                                        fontSize = 13.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = if (resendCooldown > 0) Color(0xFF90A4AE) else ForgotPrimary
                                    )
                                }
                            }

                            Spacer(modifier = Modifier.height(8.dp))

                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                OutlinedButton(
                                    onClick = { step = "request" },
                                    modifier = Modifier.weight(1f),
                                    shape = RoundedCornerShape(10.dp)
                                ) {
                                    Text("Back", fontWeight = FontWeight.Bold)
                                }

                                Button(
                                    onClick = {
                                        val cleanOtp = otpCode.trim()
                                        if (cleanOtp.length != 6) {
                                            errorMsg = "Please enter the exact 6-digit OTP code."
                                            return@Button
                                        }
                                        errorMsg = null
                                        successMsg = null
                                        loading = true
                                        scope.launch {
                                            val result = repository.verifyForgotPasswordOtp(identity.trim(), cleanOtp)
                                            result.onSuccess { body ->
                                                resetToken = (body["resetToken"] as? String) ?: "verified"
                                                successMsg = "OTP verified successfully! Set your new password."
                                                step = "reset"
                                            }.onFailure { err ->
                                                errorMsg = err.message ?: "Invalid or expired OTP code."
                                            }
                                            loading = false
                                        }
                                    },
                                    modifier = Modifier.weight(2f),
                                    shape = RoundedCornerShape(10.dp),
                                    colors = ButtonDefaults.buttonColors(containerColor = ForgotPrimary),
                                    enabled = !loading
                                ) {
                                    if (loading) {
                                        CircularProgressIndicator(modifier = Modifier.size(18.dp), color = Color.White)
                                    } else {
                                        Text("Verify OTP", fontWeight = FontWeight.Bold)
                                    }
                                }
                            }
                        }
                    }

                    // STEP 3: RESET PASSWORD
                    if (step == "reset") {
                        Column(modifier = Modifier.fillMaxWidth()) {
                            OutlinedTextField(
                                value = newPassword,
                                onValueChange = { newPassword = it },
                                label = { Text("New Password *") },
                                placeholder = { Text("Min. 6 characters") },
                                visualTransformation = if (showNewPassword) VisualTransformation.None else PasswordVisualTransformation(),
                                trailingIcon = {
                                    IconButton(onClick = { showNewPassword = !showNewPassword }) {
                                        Icon(if (showNewPassword) Icons.Default.VisibilityOff else Icons.Default.Visibility, contentDescription = null)
                                    }
                                },
                                modifier = Modifier.fillMaxWidth(),
                                shape = RoundedCornerShape(8.dp),
                                singleLine = true
                            )

                            Spacer(modifier = Modifier.height(10.dp))

                            OutlinedTextField(
                                value = confirmPassword,
                                onValueChange = { confirmPassword = it },
                                label = { Text("Confirm New Password *") },
                                placeholder = { Text("Re-enter new password") },
                                visualTransformation = if (showConfirmPassword) VisualTransformation.None else PasswordVisualTransformation(),
                                trailingIcon = {
                                    IconButton(onClick = { showConfirmPassword = !showConfirmPassword }) {
                                        Icon(if (showConfirmPassword) Icons.Default.VisibilityOff else Icons.Default.Visibility, contentDescription = null)
                                    }
                                },
                                modifier = Modifier.fillMaxWidth(),
                                shape = RoundedCornerShape(8.dp),
                                singleLine = true
                            )

                            Spacer(modifier = Modifier.height(16.dp))

                            Button(
                                onClick = {
                                    if (newPassword.length < 6) {
                                        errorMsg = "Password must be at least 6 characters long."
                                        return@Button
                                    }
                                    if (newPassword != confirmPassword) {
                                        errorMsg = "New password and Confirm password do not match."
                                        return@Button
                                    }
                                    errorMsg = null
                                    successMsg = null
                                    loading = true
                                    scope.launch {
                                        val result = repository.resetForgotPassword(identity.trim(), resetToken, newPassword)
                                        result.onSuccess {
                                            Toast.makeText(context, "Password reset successful! Please login.", Toast.LENGTH_LONG).show()
                                            onBackToLogin()
                                        }.onFailure { err ->
                                            errorMsg = err.message ?: "Failed to reset password. Please try again."
                                        }
                                        loading = false
                                    }
                                },
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(50.dp),
                                shape = RoundedCornerShape(14.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = ForgotPrimary),
                                enabled = !loading
                            ) {
                                if (loading) {
                                    CircularProgressIndicator(modifier = Modifier.size(18.dp), color = Color.White)
                                } else {
                                    Icon(Icons.Default.CheckCircle, contentDescription = null, tint = Color.White, modifier = Modifier.size(16.dp))
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text("Reset Password & Login", fontSize = 14.sp, fontWeight = FontWeight.ExtraBold, color = Color.White)
                                }
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(18.dp))

                    // Secondary Link to Login Page
                    TextButton(onClick = onBackToLogin) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = null, tint = ForgotPrimary, modifier = Modifier.size(14.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Return to Login Page", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = ForgotPrimary)
                        }
                    }

                    Spacer(modifier = Modifier.height(18.dp))
                    HorizontalDivider(color = Color(0xFFECEFF1))
                    Spacer(modifier = Modifier.height(14.dp))

                    // Footer Badges Grid
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        TrustBadgeItem(icon = Icons.Default.Lock, label = "Secure Login", iconColor = ForgotPrimary, modifier = Modifier.weight(1f))
                        TrustBadgeItem(icon = Icons.Default.Memory, label = "AI Powered", iconColor = Color(0xFF8E24AA), modifier = Modifier.weight(1f))
                    }

                    Spacer(modifier = Modifier.height(6.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        TrustBadgeItem(icon = Icons.Default.WifiOff, label = "Offline Support", iconColor = Color(0xFFED6C02), modifier = Modifier.weight(1f))
                        TrustBadgeItem(icon = Icons.Default.Shield, label = "Protected EHR", iconColor = Color(0xFF2E7D32), modifier = Modifier.weight(1f))
                    }

                    Spacer(modifier = Modifier.height(16.dp))

                    Text(
                        text = "© 2026 ASHA EHR Companion • Empowering ASHA Workers",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFF90A4AE),
                        textAlign = TextAlign.Center
                    )
                }
            }
        }
    }
}
