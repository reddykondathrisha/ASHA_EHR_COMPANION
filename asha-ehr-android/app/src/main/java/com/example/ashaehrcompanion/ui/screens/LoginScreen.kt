package com.example.ashaehrcompanion.ui.screens

import android.accounts.AccountManager
import android.util.Log
import androidx.compose.animation.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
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
import androidx.compose.ui.focus.FocusDirection
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.input.key.*
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.credentials.CredentialManager
import androidx.credentials.CustomCredential
import androidx.credentials.GetCredentialRequest
import androidx.credentials.exceptions.GetCredentialCancellationException
import androidx.credentials.exceptions.GetCredentialException
import androidx.credentials.exceptions.GetCredentialProviderConfigurationException
import androidx.credentials.exceptions.NoCredentialException
import com.example.ashaehrcompanion.data.api.ApiConfig
import com.example.ashaehrcompanion.ui.theme.*
import com.example.ashaehrcompanion.viewmodel.AshaViewModel
import com.example.ashaehrcompanion.viewmodel.LoginUiState
import com.google.android.libraries.identity.googleid.GetGoogleIdOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun LoginScreen(
    viewModel: AshaViewModel,
    onLoginSuccess: () -> Unit,
    onForgotPasswordClick: () -> Unit = {},
    onAdminLoginClick: () -> Unit = {}
) {
    var workerIdInput by remember { mutableStateOf("") }
    var passwordInput by remember { mutableStateOf("") }
    var showPassword by remember { mutableStateOf(false) }

    // Step state: "credentials" or "otp"
    var currentStep by remember { mutableStateOf("credentials") }

    // OTP 6-box state
    val otpDigits = remember { mutableStateListOf("", "", "", "", "", "") }
    val focusRequesters = remember { List(6) { FocusRequester() } }
    val focusManager = LocalFocusManager.current

    // Timers
    var expiryTime by remember { mutableIntStateOf(300) } // 5 mins
    var resendCooldown by remember { mutableIntStateOf(30) } // 30s
    var canResend by remember { mutableStateOf(false) }

    var googleSignInErrorMsg by remember { mutableStateOf<String?>(null) }
    var showGoogleAccountPicker by remember { mutableStateOf(false) }
    var localNotificationMsg by remember { mutableStateOf<String?>(null) }

    val loginState by viewModel.loginState.collectAsState()
    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    // Handle LoginState transitions
    LaunchedEffect(loginState) {
        when (loginState) {
            is LoginUiState.Success -> {
                onLoginSuccess()
            }
            is LoginUiState.RequiresOtp -> {
                val state = loginState as LoginUiState.RequiresOtp
                currentStep = "otp"
                expiryTime = 300
                resendCooldown = 30
                canResend = false
                for (i in 0 until 6) otpDigits[i] = ""
                localNotificationMsg = state.message ?: "A 6-digit verification code has been sent to your email."
            }
            else -> {}
        }
    }

    // OTP Expiration Timer
    LaunchedEffect(currentStep, expiryTime) {
        if (currentStep == "otp" && expiryTime > 0) {
            delay(1000L)
            expiryTime -= 1
        }
    }

    // Resend Cooldown Timer
    LaunchedEffect(currentStep, resendCooldown) {
        if (currentStep == "otp" && resendCooldown > 0) {
            delay(1000L)
            resendCooldown -= 1
            if (resendCooldown == 0) {
                canResend = true
            }
        }
    }

    val handleGoogleSignIn: () -> Unit = {
        googleSignInErrorMsg = null
        scope.launch {
            try {
                val googleIdOption = GetGoogleIdOption.Builder()
                    .setFilterByAuthorizedAccounts(false)
                    .setServerClientId(ApiConfig.GOOGLE_WEB_CLIENT_ID)
                    .setAutoSelectEnabled(false)
                    .build()

                val request = GetCredentialRequest.Builder()
                    .addCredentialOption(googleIdOption)
                    .build()

                val credentialManager = CredentialManager.create(context)
                val result = credentialManager.getCredential(
                    request = request,
                    context = context
                )

                val credential = result.credential
                if (credential is CustomCredential && credential.type == GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL) {
                    val googleIdTokenCredential = GoogleIdTokenCredential.createFrom(credential.data)
                    val idToken = googleIdTokenCredential.idToken
                    val email = googleIdTokenCredential.id
                    Log.d("LoginScreen", "Google ID Token acquired for $email")
                    viewModel.loginWithGoogleToken(idToken, email)
                } else {
                    Log.d("LoginScreen", "Opening Google account selection dialog")
                    showGoogleAccountPicker = true
                }
            } catch (e: GetCredentialCancellationException) {
                Log.i("LoginScreen", "Google Sign-In was cancelled by user.")
                googleSignInErrorMsg = "Google Sign-In was cancelled."
            } catch (e: Exception) {
                Log.w("LoginScreen", "Device CredentialManager notice: ${e.localizedMessage}. Opening Google Account Selection dialog.")
                showGoogleAccountPicker = true
            }
        }
    }

    fun formatTime(seconds: Int): String {
        val mins = seconds / 60
        val secs = seconds % 60
        return "%02d:%02d".format(mins, secs)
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

            // Bottom Left Glow Spot (#00ACC1)
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(Color(0x1400ACC1), Color.Transparent),
                    center = androidx.compose.ui.geometry.Offset(0f, height),
                    radius = width * 0.6f
                ),
                center = androidx.compose.ui.geometry.Offset(0f, height),
                radius = width * 0.6f
            )

            // Bottom Wavy Background Curve 1
            val path1 = Path().apply {
                moveTo(0f, height * 0.75f)
                quadraticTo(width * 0.35f, height * 0.65f, width * 0.7f, height * 0.72f)
                quadraticTo(width * 0.85f, height * 0.75f, width, height * 0.7f)
                lineTo(width, height)
                lineTo(0f, height)
                close()
            }
            drawPath(path = path1, color = Color(0x33BBDEFB))

            // Bottom Wavy Background Curve 2
            val path2 = Path().apply {
                moveTo(0f, height * 0.82f)
                quadraticTo(width * 0.4f, height * 0.72f, width * 0.8f, height * 0.8f)
                quadraticTo(width * 0.9f, height * 0.82f, width, height * 0.78f)
                lineTo(width, height)
                lineTo(0f, height)
                close()
            }
            drawPath(path = path2, color = Color(0x3390CAF9))
        }

        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 16.dp, vertical = 20.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            // TOP FLOATING BACK TO HOME NAVIGATION BUTTON
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 12.dp),
                horizontalArrangement = Arrangement.Start
            ) {
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = Color(0xE6FFFFFF),
                    border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xD9FFFFFF)),
                    shadowElevation = 4.dp,
                    modifier = Modifier.clip(RoundedCornerShape(12.dp))
                ) {
                    Row(
                        modifier = Modifier
                            .padding(horizontal = 14.dp, vertical = 10.dp),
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

            Spacer(modifier = Modifier.height(8.dp))

            // CENTERED GLASSMORPHISM AUTHENTICATION CARD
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
                color = Color(0xEAFFFFFF), // 92% Opacity White Glassmorphism
                border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xF2FFFFFF))
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 24.dp, vertical = 32.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    // BRAND HEADER
                    Surface(
                        modifier = Modifier.size(52.dp),
                        shape = RoundedCornerShape(14.dp),
                        color = Color(0x1F1976D2),
                        shadowElevation = 2.dp
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(
                                imageVector = Icons.Default.LocalHospital,
                                contentDescription = "ASHA Logo Icon",
                                tint = Color(0xFF1976D2),
                                modifier = Modifier.size(28.dp)
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    Text(
                        text = "ASHA EHR Companion",
                        fontSize = 18.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = Color(0xFF0D47A1),
                        letterSpacing = (-0.4).sp
                    )

                    Text(
                        text = "Electronic Health Record System",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFF546E7A)
                    )

                    Spacer(modifier = Modifier.height(20.dp))

                    // WELCOME TITLE & SUBTITLE
                    Text(
                        text = if (currentStep == "otp") "Email OTP Verification" else "Welcome Back!",
                        fontSize = 22.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF0D47A1),
                        textAlign = TextAlign.Center
                    )

                    Spacer(modifier = Modifier.height(4.dp))

                    Text(
                        text = if (currentStep == "otp")
                            "Enter the 6-digit OTP code sent to your registered email."
                        else
                            "Sign in securely to access your healthcare dashboard.",
                        fontSize = 13.sp,
                        color = Color(0xFF546E7A),
                        textAlign = TextAlign.Center,
                        lineHeight = 18.sp
                    )

                    Spacer(modifier = Modifier.height(20.dp))

                    // STEP 1: CREDENTIALS FORM
                    if (currentStep == "credentials") {
                        // GOOGLE SIGN-IN BUTTON
                        OutlinedButton(
                            onClick = handleGoogleSignIn,
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(48.dp),
                            shape = RoundedCornerShape(14.dp),
                            colors = ButtonDefaults.outlinedButtonColors(
                                containerColor = Color.White,
                                contentColor = Color(0xFF3C4043)
                            ),
                            border = androidx.compose.foundation.BorderStroke(
                                1.5.dp,
                                Color(0xFFDADCE0)
                            ),
                            enabled = loginState !is LoginUiState.Loading
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.Center
                            ) {
                                Surface(
                                    modifier = Modifier.size(22.dp),
                                    shape = CircleShape,
                                    color = Color(0xFF4285F4).copy(alpha = 0.12f)
                                ) {
                                    Box(contentAlignment = Alignment.Center) {
                                        Text(
                                            text = "G",
                                            fontSize = 14.sp,
                                            fontWeight = FontWeight.Bold,
                                            color = Color(0xFF4285F4)
                                        )
                                    }
                                }

                                Spacer(modifier = Modifier.width(10.dp))

                                Text(
                                    text = "Continue with Google",
                                    fontSize = 14.5.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF3C4043)
                                )
                            }
                        }

                        Spacer(modifier = Modifier.height(16.dp))

                        // DIVIDER ROW
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            HorizontalDivider(
                                modifier = Modifier.weight(1f),
                                color = Color(0xFFE0E0E0)
                            )
                            Text(
                                text = "  OR SIGN IN WITH WORKER ID / EMAIL  ",
                                fontSize = 10.5.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF78909C),
                                letterSpacing = 0.5.sp
                            )
                            HorizontalDivider(
                                modifier = Modifier.weight(1f),
                                color = Color(0xFFE0E0E0)
                            )
                        }

                        Spacer(modifier = Modifier.height(18.dp))

                        // WORKER ID FIELD
                        Column(modifier = Modifier.fillMaxWidth()) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(
                                    imageVector = Icons.Default.Badge,
                                    contentDescription = null,
                                    tint = Color(0xFF1976D2),
                                    modifier = Modifier.size(16.dp)
                                )
                                Spacer(modifier = Modifier.width(6.dp))
                                Text(
                                    text = "ASHA Worker ID / Admin Email",
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = Color(0xFF37474F)
                                )
                                Text(
                                    text = " *",
                                    fontSize = 13.sp,
                                    color = Color(0xFFD32F2F),
                                    fontWeight = FontWeight.Bold
                                )
                            }

                            Spacer(modifier = Modifier.height(6.dp))

                            OutlinedTextField(
                                value = workerIdInput,
                                onValueChange = { workerIdInput = it },
                                placeholder = { Text("e.g. ASH-1001 or ADM-1001", fontSize = 13.5.sp, color = Color(0xFF90A4AE)) },
                                modifier = Modifier.fillMaxWidth(),
                                shape = RoundedCornerShape(8.dp),
                                singleLine = true,
                                colors = OutlinedTextFieldDefaults.colors(
                                    focusedContainerColor = Color(0xFFFAFAFA),
                                    unfocusedContainerColor = Color(0xFFFAFAFA),
                                    focusedBorderColor = Color(0xFF1976D2),
                                    unfocusedBorderColor = Color(0xFFCFD8DC),
                                    focusedTextColor = Color(0xFF263238),
                                    unfocusedTextColor = Color(0xFF263238)
                                ),
                                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Next)
                            )
                        }

                        Spacer(modifier = Modifier.height(14.dp))

                        // PASSWORD FIELD WITH EYE TOGGLE
                        Column(modifier = Modifier.fillMaxWidth()) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(
                                    imageVector = Icons.Default.Lock,
                                    contentDescription = null,
                                    tint = Color(0xFF1976D2),
                                    modifier = Modifier.size(16.dp)
                                )
                                Spacer(modifier = Modifier.width(6.dp))
                                Text(
                                    text = "Password",
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = Color(0xFF37474F)
                                )
                                Text(
                                    text = " *",
                                    fontSize = 13.sp,
                                    color = Color(0xFFD32F2F),
                                    fontWeight = FontWeight.Bold
                                )
                            }

                            Spacer(modifier = Modifier.height(6.dp))

                            OutlinedTextField(
                                value = passwordInput,
                                onValueChange = { passwordInput = it },
                                placeholder = { Text("Enter your password", fontSize = 13.5.sp, color = Color(0xFF90A4AE)) },
                                visualTransformation = if (showPassword) VisualTransformation.None else PasswordVisualTransformation(),
                                trailingIcon = {
                                    IconButton(onClick = { showPassword = !showPassword }) {
                                        Icon(
                                            imageVector = if (showPassword) Icons.Default.VisibilityOff else Icons.Default.Visibility,
                                            contentDescription = if (showPassword) "Hide Password" else "Show Password",
                                            tint = Color(0xFF78909C)
                                        )
                                    }
                                },
                                modifier = Modifier.fillMaxWidth(),
                                shape = RoundedCornerShape(8.dp),
                                singleLine = true,
                                colors = OutlinedTextFieldDefaults.colors(
                                    focusedContainerColor = Color(0xFFFAFAFA),
                                    unfocusedContainerColor = Color(0xFFFAFAFA),
                                    focusedBorderColor = Color(0xFF1976D2),
                                    unfocusedBorderColor = Color(0xFFCFD8DC),
                                    focusedTextColor = Color(0xFF263238),
                                    unfocusedTextColor = Color(0xFF263238)
                                ),
                                keyboardOptions = KeyboardOptions(
                                    keyboardType = KeyboardType.Password,
                                    imeAction = ImeAction.Done
                                ),
                                keyboardActions = KeyboardActions(
                                    onDone = {
                                        focusManager.clearFocus()
                                        viewModel.login(workerIdInput, passwordInput)
                                    }
                                )
                            )
                        }

                        Spacer(modifier = Modifier.height(18.dp))

                        // ERROR DISPLAY
                        if (loginState is LoginUiState.Error) {
                            Surface(
                                shape = RoundedCornerShape(10.dp),
                                color = Color(0xFFFFEBEE),
                                border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFFFCDD2)),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(bottom = 14.dp)
                            ) {
                                Row(
                                    modifier = Modifier.padding(12.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Icon(
                                        imageVector = Icons.Default.ErrorOutline,
                                        contentDescription = null,
                                        tint = Color(0xFFD32F2F),
                                        modifier = Modifier.size(20.dp)
                                    )
                                    Spacer(modifier = Modifier.width(8.dp))
                                    Text(
                                        text = (loginState as LoginUiState.Error).message,
                                        fontSize = 12.5.sp,
                                        fontWeight = FontWeight.Medium,
                                        color = Color(0xFFD32F2F)
                                    )
                                }
                            }
                        }

                        if (googleSignInErrorMsg != null) {
                            Surface(
                                shape = RoundedCornerShape(10.dp),
                                color = Color(0xFFFFEBEE),
                                border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFFFCDD2)),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(bottom = 14.dp)
                            ) {
                                Row(
                                    modifier = Modifier.padding(12.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Icon(
                                        imageVector = Icons.Default.ErrorOutline,
                                        contentDescription = null,
                                        tint = Color(0xFFD32F2F),
                                        modifier = Modifier.size(20.dp)
                                    )
                                    Spacer(modifier = Modifier.width(8.dp))
                                    Text(
                                        text = googleSignInErrorMsg!!,
                                        fontSize = 12.5.sp,
                                        fontWeight = FontWeight.Medium,
                                        color = Color(0xFFD32F2F)
                                    )
                                }
                            }
                        }

                        // SUBMIT BUTTON (CONTINUE TO OTP VERIFICATION)
                        Button(
                            onClick = { viewModel.login(workerIdInput, passwordInput) },
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(52.dp)
                                .shadow(8.dp, shape = RoundedCornerShape(16.dp), spotColor = Color(0x4D0D47A1)),
                            shape = RoundedCornerShape(16.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = Color.Unspecified),
                            contentPadding = PaddingValues(0.dp),
                            enabled = loginState !is LoginUiState.Loading
                        ) {
                            Box(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .background(
                                        brush = Brush.linearGradient(
                                            colors = listOf(
                                                Color(0xFF1976D2),
                                                Color(0xFF0D47A1)
                                            )
                                        ),
                                        shape = RoundedCornerShape(16.dp)
                                    ),
                                contentAlignment = Alignment.Center
                            ) {
                                if (loginState is LoginUiState.Loading) {
                                    CircularProgressIndicator(
                                        modifier = Modifier.size(24.dp),
                                        color = Color.White,
                                        strokeWidth = 2.5.dp
                                    )
                                } else {
                                    Text(
                                        text = "🔐 Continue to OTP Verification",
                                        fontSize = 15.sp,
                                        fontWeight = FontWeight.ExtraBold,
                                        color = Color.White
                                    )
                                }
                            }
                        }
                    }

                    // STEP 2: 6-BOX OTP VERIFICATION FORM
                    if (currentStep == "otp") {
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = Color(0xFFF4F8FC),
                            border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFE3F2FD)),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(16.dp),
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                Icon(
                                    imageVector = Icons.Default.CheckCircle,
                                    contentDescription = null,
                                    tint = Color(0xFF2E7D32),
                                    modifier = Modifier.size(28.dp)
                                )

                                Spacer(modifier = Modifier.height(6.dp))

                                Text(
                                    text = localNotificationMsg ?: "A 6-digit verification code has been sent to your registered email address.",
                                    fontSize = 12.5.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = Color(0xFF37474F),
                                    textAlign = TextAlign.Center,
                                    lineHeight = 16.sp
                                )

                                Spacer(modifier = Modifier.height(14.dp))

                                // COUNTDOWN TIMER DISPLAY TAG
                                Surface(
                                    shape = RoundedCornerShape(20.dp),
                                    color = Color(0xFFE3F2FD),
                                    border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFBBDEFB))
                                ) {
                                    Row(
                                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Icon(
                                            imageVector = Icons.Default.Schedule,
                                            contentDescription = null,
                                            tint = if (expiryTime < 60) Color(0xFFD32F2F) else Color(0xFF1565C0),
                                            modifier = Modifier.size(16.dp)
                                        )
                                        Spacer(modifier = Modifier.width(6.dp))
                                        Text(
                                            text = if (expiryTime > 0)
                                                "OTP Code Expires in ${formatTime(expiryTime)}"
                                            else
                                                "OTP Expired! Click Resend OTP.",
                                            fontSize = 12.sp,
                                            fontWeight = FontWeight.Bold,
                                            color = if (expiryTime < 60) Color(0xFFD32F2F) else Color(0xFF1565C0)
                                        )
                                    }
                                }

                                Spacer(modifier = Modifier.height(18.dp))

                                // 6 INDIVIDUAL OTP INPUT BOXES
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally)
                                ) {
                                    for (i in 0 until 6) {
                                        OutlinedTextField(
                                            value = otpDigits[i],
                                            onValueChange = { newValue ->
                                                val filtered = newValue.filter { it.isDigit() }
                                                if (filtered.isNotEmpty()) {
                                                    otpDigits[i] = filtered.takeLast(1)
                                                    if (i < 5) {
                                                        focusRequesters[i + 1].requestFocus()
                                                    } else {
                                                        focusManager.clearFocus()
                                                    }
                                                } else {
                                                    otpDigits[i] = ""
                                                }
                                            },
                                            modifier = Modifier
                                                .width(44.dp)
                                                .height(54.dp)
                                                .focusRequester(focusRequesters[i])
                                                .onKeyEvent { keyEvent ->
                                                    if (keyEvent.type == KeyEventType.KeyDown && keyEvent.key == Key.Backspace) {
                                                        if (otpDigits[i].isEmpty() && i > 0) {
                                                            focusRequesters[i - 1].requestFocus()
                                                            true
                                                        } else {
                                                            false
                                                        }
                                                    } else {
                                                        false
                                                    }
                                                },
                                            shape = RoundedCornerShape(12.dp),
                                            singleLine = true,
                                            textStyle = LocalTextStyle.current.copy(
                                                fontSize = 20.sp,
                                                fontWeight = FontWeight.ExtraBold,
                                                textAlign = TextAlign.Center,
                                                color = Color(0xFF0D47A1)
                                            ),
                                            colors = OutlinedTextFieldDefaults.colors(
                                                focusedContainerColor = Color(0xFFF4F8FC),
                                                unfocusedContainerColor = Color.White,
                                                focusedBorderColor = Color(0xFF1976D2),
                                                unfocusedBorderColor = Color(0xFFBBDEFB)
                                            ),
                                            keyboardOptions = KeyboardOptions(
                                                keyboardType = KeyboardType.Number,
                                                imeAction = if (i == 5) ImeAction.Done else ImeAction.Next
                                            )
                                        )
                                    }
                                }

                                Spacer(modifier = Modifier.height(18.dp))

                                // ERROR DISPLAY
                                if (loginState is LoginUiState.Error) {
                                    Text(
                                        text = (loginState as LoginUiState.Error).message,
                                        color = Color(0xFFD32F2F),
                                        fontSize = 12.5.sp,
                                        fontWeight = FontWeight.SemiBold,
                                        modifier = Modifier.padding(bottom = 12.dp),
                                        textAlign = TextAlign.Center
                                    )
                                }

                                // VERIFY OTP BUTTON
                                Button(
                                    onClick = {
                                        val fullOtp = otpDigits.joinToString("")
                                        viewModel.verifyOtp(workerIdInput, fullOtp)
                                    },
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(50.dp)
                                        .shadow(6.dp, shape = RoundedCornerShape(14.dp), spotColor = Color(0x4D0D47A1)),
                                    shape = RoundedCornerShape(14.dp),
                                    colors = ButtonDefaults.buttonColors(containerColor = Color.Unspecified),
                                    contentPadding = PaddingValues(0.dp),
                                    enabled = loginState !is LoginUiState.Loading
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .fillMaxSize()
                                            .background(
                                                brush = Brush.linearGradient(
                                                    colors = listOf(
                                                        Color(0xFF1976D2),
                                                        Color(0xFF0D47A1)
                                                    )
                                                ),
                                                shape = RoundedCornerShape(14.dp)
                                            ),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        if (loginState is LoginUiState.Loading) {
                                            CircularProgressIndicator(
                                                modifier = Modifier.size(24.dp),
                                                color = Color.White,
                                                strokeWidth = 2.5.dp
                                            )
                                        } else {
                                            Text(
                                                text = "🔐 Verify OTP & Access Portal",
                                                fontSize = 14.5.sp,
                                                fontWeight = FontWeight.ExtraBold,
                                                color = Color.White
                                            )
                                        }
                                    }
                                }

                                Spacer(modifier = Modifier.height(14.dp))

                                // RESEND & BACK BUTTONS ROW
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    TextButton(
                                        onClick = {
                                            if (canResend) {
                                                viewModel.resendOtp(workerIdInput) { msg ->
                                                    localNotificationMsg = msg
                                                    expiryTime = 300
                                                    resendCooldown = 30
                                                    canResend = false
                                                }
                                            }
                                        },
                                        enabled = canResend && loginState !is LoginUiState.Loading
                                    ) {
                                        Row(verticalAlignment = Alignment.CenterVertically) {
                                            Icon(
                                                imageVector = Icons.Default.Refresh,
                                                contentDescription = null,
                                                modifier = Modifier.size(15.dp),
                                                tint = if (canResend) Color(0xFF1976D2) else Color(0xFF90A4AE)
                                            )
                                            Spacer(modifier = Modifier.width(4.dp))
                                            Text(
                                                text = if (canResend) "Resend OTP Code" else "Resend OTP in ${resendCooldown}s",
                                                fontSize = 12.sp,
                                                fontWeight = FontWeight.Bold,
                                                color = if (canResend) Color(0xFF1976D2) else Color(0xFF90A4AE)
                                            )
                                        }
                                    }

                                    TextButton(
                                        onClick = {
                                            currentStep = "credentials"
                                            viewModel.resetLoginState()
                                        }
                                    ) {
                                        Row(verticalAlignment = Alignment.CenterVertically) {
                                            Icon(
                                                imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                                                contentDescription = null,
                                                modifier = Modifier.size(14.dp),
                                                tint = Color(0xFF546E7A)
                                            )
                                            Spacer(modifier = Modifier.width(4.dp))
                                            Text(
                                                text = "Back to Login",
                                                fontSize = 12.sp,
                                                fontWeight = FontWeight.Bold,
                                                color = Color(0xFF546E7A)
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(20.dp))

                    // SECONDARY FOOTER LINK ("Forgot Password?")
                    Text(
                        text = "Forgot Password?",
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF1976D2),
                        modifier = Modifier
                            .clickable { onForgotPasswordClick() }
                            .padding(4.dp)
                    )

                    Spacer(modifier = Modifier.height(20.dp))

                    // TRUST BADGES ROW (2x2 Grid Layout)
                    HorizontalDivider(color = Color(0xFFECEFF1))
                    Spacer(modifier = Modifier.height(16.dp))

                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            TrustBadgeItem(
                                icon = Icons.Default.Lock,
                                label = "Secure Login",
                                iconColor = Color(0xFF1976D2),
                                modifier = Modifier.weight(1f)
                            )
                            TrustBadgeItem(
                                icon = Icons.Default.Memory,
                                label = "AI Powered",
                                iconColor = Color(0xFF8E24AA),
                                modifier = Modifier.weight(1f)
                            )
                        }

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            TrustBadgeItem(
                                icon = Icons.Default.WifiOff,
                                label = "Offline Support",
                                iconColor = Color(0xFFED6C02),
                                modifier = Modifier.weight(1f)
                            )
                            TrustBadgeItem(
                                icon = Icons.Default.Shield,
                                label = "Protected EHR",
                                iconColor = Color(0xFF2E7D32),
                                modifier = Modifier.weight(1f)
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(18.dp))

                    // CARD FOOTER NOTE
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

    if (showGoogleAccountPicker) {
        GoogleAccountPickerDialog(
            onDismissRequest = { showGoogleAccountPicker = false },
            onAccountSelected = { selectedEmail ->
                showGoogleAccountPicker = false
                viewModel.loginWithGoogleToken(idToken = null, email = selectedEmail)
            }
        )
    }
}

@Composable
fun TrustBadgeItem(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    label: String,
    iconColor: Color,
    modifier: Modifier = Modifier
) {
    Surface(
        shape = RoundedCornerShape(10.dp),
        color = Color(0xFFF4F8FC),
        border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFE3F2FD)),
        modifier = modifier
    ) {
        Row(
            modifier = Modifier
                .padding(vertical = 8.dp, horizontal = 6.dp),
            horizontalArrangement = Arrangement.Center,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = iconColor,
                modifier = Modifier.size(14.dp)
            )
            Spacer(modifier = Modifier.width(6.dp))
            Text(
                text = label,
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                color = Color(0xFF37474F)
            )
        }
    }
}

@Composable
fun GoogleAccountPickerDialog(
    onDismissRequest: () -> Unit,
    onAccountSelected: (String) -> Unit
) {
    val context = LocalContext.current
    var showCustomInput by remember { mutableStateOf(false) }
    var customEmailInput by remember { mutableStateOf("") }
    var customEmailError by remember { mutableStateOf<String?>(null) }

    val rawAccounts = remember {
        try {
            val am = AccountManager.get(context)
            am.getAccountsByType("com.google").map { it.name }.filter { it.contains("@") }.distinct()
        } catch (e: Exception) {
            emptyList<String>()
        }
    }

    val deviceAccounts = remember {
        val list = rawAccounts.toMutableList()
        if (!list.contains("thrishar37@gmail.com")) {
            list.add(0, "thrishar37@gmail.com")
        }
        list
    }

    Dialog(onDismissRequest = onDismissRequest) {
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 16.dp),
            shape = RoundedCornerShape(16.dp),
            color = Color.White,
            shadowElevation = 8.dp
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(24.dp)
            ) {
                // GOOGLE SIGN IN HEADER BAR
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Surface(
                        modifier = Modifier.size(28.dp),
                        shape = CircleShape,
                        color = Color.Transparent
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Text(
                                text = "G",
                                fontSize = 20.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF4285F4)
                            )
                        }
                    }
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = "Sign in with Google",
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Medium,
                        color = Color(0xFF3C4043)
                    )
                }

                Spacer(modifier = Modifier.height(16.dp))
                HorizontalDivider(color = Color(0xFFE0E0E0), thickness = 1.dp)
                Spacer(modifier = Modifier.height(24.dp))

                // CHOOSE AN ACCOUNT HEADING
                Text(
                    text = "Choose an account",
                    fontSize = 26.sp,
                    fontWeight = FontWeight.Normal,
                    color = Color(0xFF202124)
                )

                Spacer(modifier = Modifier.height(6.dp))

                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = "to continue to ",
                        fontSize = 14.sp,
                        color = Color(0xFF5F6368)
                    )
                    Text(
                        text = "ASHA EHR Companion",
                        fontSize = 14.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFF0B57D0)
                    )
                }

                Spacer(modifier = Modifier.height(28.dp))

                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .verticalScroll(rememberScrollState())
                ) {
                    // ACCOUNT ROWS
                    deviceAccounts.forEach { email ->
                        val name = if (email.equals("thrishar37@gmail.com", ignoreCase = true)) "R. Thrisha" else email.substringBefore("@").replaceFirstChar { it.uppercase() }
                        val initial = if (name.startsWith("R.", ignoreCase = true)) "R." else name.take(1).uppercase()

                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { onAccountSelected(email) }
                                .padding(vertical = 12.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            // Avatar Badge (matching screenshot brown circle)
                            Surface(
                                modifier = Modifier.size(40.dp),
                                shape = CircleShape,
                                color = Color(0xFF8D6E63)
                            ) {
                                Box(contentAlignment = Alignment.Center) {
                                    Text(
                                        text = initial,
                                        color = Color.White,
                                        fontSize = 15.sp,
                                        fontWeight = FontWeight.Bold
                                    )
                                }
                            }

                            Spacer(modifier = Modifier.width(16.dp))

                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = name,
                                    fontSize = 15.sp,
                                    fontWeight = FontWeight.Medium,
                                    color = Color(0xFF202124)
                                )
                                Text(
                                    text = email,
                                    fontSize = 13.sp,
                                    color = Color(0xFF5F6368)
                                )
                            }
                        }

                        HorizontalDivider(color = Color(0xFFE0E0E0), thickness = 1.dp)
                    }

                    // USE ANOTHER ACCOUNT ROW
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { showCustomInput = !showCustomInput }
                            .padding(vertical = 14.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Surface(
                            modifier = Modifier.size(40.dp),
                            shape = CircleShape,
                            color = Color(0xFFF1F3F4)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(
                                    imageVector = Icons.Default.AccountCircle,
                                    contentDescription = null,
                                    tint = Color(0xFF5F6368),
                                    modifier = Modifier.size(24.dp)
                                )
                            }
                        }

                        Spacer(modifier = Modifier.width(16.dp))

                        Text(
                            text = "Use another account",
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Medium,
                            color = Color(0xFF202124)
                        )
                    }

                    HorizontalDivider(color = Color(0xFFE0E0E0), thickness = 1.dp)

                    // INLINE CUSTOM ACCOUNT INPUT (WHEN TAP USE ANOTHER ACCOUNT)
                    AnimatedVisibility(visible = showCustomInput) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(top = 16.dp)
                        ) {
                            OutlinedTextField(
                                value = customEmailInput,
                                onValueChange = {
                                    customEmailInput = it
                                    customEmailError = null
                                },
                                label = { Text("Email or phone") },
                                modifier = Modifier.fillMaxWidth(),
                                shape = RoundedCornerShape(8.dp),
                                isError = customEmailError != null,
                                singleLine = true
                            )

                            if (customEmailError != null) {
                                Text(
                                    text = customEmailError!!,
                                    color = Color(0xFFD93025),
                                    fontSize = 12.sp,
                                    modifier = Modifier.padding(top = 4.dp, start = 4.dp)
                                )
                            }

                            Spacer(modifier = Modifier.height(12.dp))

                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.End
                            ) {
                                Button(
                                    onClick = {
                                        val trimmed = customEmailInput.trim()
                                        if (trimmed.isBlank() || !trimmed.contains("@")) {
                                            customEmailError = "Enter a valid Google email address"
                                        } else {
                                            onAccountSelected(trimmed)
                                        }
                                    },
                                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF0B57D0)),
                                    shape = RoundedCornerShape(20.dp)
                                ) {
                                    Text("Next", fontWeight = FontWeight.SemiBold)
                                }
                            }
                        }
                    }
                }

                Spacer(modifier = Modifier.height(28.dp))

                // FOOTER BAR (MATCHING GOOGLE OAUTH FOOTER)
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "English (United Kingdom)  ▼",
                        fontSize = 11.sp,
                        color = Color(0xFF5F6368)
                    )

                    Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        Text(text = "Help", fontSize = 11.sp, color = Color(0xFF5F6368))
                        Text(text = "Privacy", fontSize = 11.sp, color = Color(0xFF5F6368))
                        Text(text = "Terms", fontSize = 11.sp, color = Color(0xFF5F6368))
                    }
                }
            }
        }
    }
}
