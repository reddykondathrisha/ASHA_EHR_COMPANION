package com.example.ashaehrcompanion.data.model

import com.google.gson.annotations.SerializedName

data class LoginRequest(
    val workerId: String,
    val password: String? = null
)

data class GoogleLoginRequest(
    val token: String? = null,
    val email: String? = null
)

data class VerifyOtpRequest(
    val workerId: String,
    val otp: String
)

data class ResendOtpRequest(
    val workerId: String
)

data class LoginResponse(
    val status: String? = null,
    val token: String? = null,
    val workerId: String? = null,
    val name: String? = null,
    val email: String? = null,
    val village: String? = null,
    val assignedVillages: List<String>? = null,
    val subCenter: String? = null,
    val role: String? = null,
    val message: String? = null,
    val requiresOtp: Boolean? = null,
    val firstLogin: Boolean? = null,
    val user: Map<String, Any?>? = null
)

data class CommandCenterSummary(
    val totalPatients: Int = 0,
    val malePatients: Int = 0,
    val femalePatients: Int = 0,
    val pregnantWomen: Int = 0,
    val childRecords: Int = 0,
    val vaccinationsCompleted: Int = 0,
    val vaccinationsDueToday: Int = 0,
    val vaccinationsDue: Int = 0,
    val highRiskPregnancies: Int = 0,
    val telemedicineConsultations: Int = 0,
    val todaysVisits: Int = 0,
    val aiHighRiskPatients: Int = 0,
    val emergencyCases: Int = 0,
    val followupsDueToday: Int = 0,
    val malnourishedChildren: Int = 0
)

data class EmergencyAlert(
    @SerializedName("_id") val id: String? = null,
    val patientId: String? = null,
    val patientName: String? = null,
    val village: String? = null,
    val alertType: String? = null,
    val priority: String? = null,
    val recommendedAction: String? = null
)

data class DiseaseCategoryTag(
    val name: String = "",
    val count: Int = 0
)

data class AiSummaryData(
    val hasRecord: Boolean = false,
    val riskLevel: String? = null,
    val riskScore: Any? = null,
    val diseasePrediction: String? = null,
    val recommendations: List<String>? = null,
    val lastAssessmentTime: String? = null,
    val predictionAccuracyPercent: Int = 94,
    val highRiskCount: Int = 0,
    val mediumRiskCount: Int = 0,
    val lowRiskCount: Int = 0,
    val diseaseCategories: List<DiseaseCategoryTag>? = null
) {
    fun getScoreValue(): Int {
        return when (riskScore) {
            is Number -> riskScore.toInt()
            is String -> riskScore.toDoubleOrNull()?.toInt() ?: 0
            else -> 0
        }
    }
}

data class MaternalSummaryData(
    val ancProgressPercent: Int = 0,
    val totalMothers: Int = 0,
    val highRiskAnc: Int = 0,
    val normalPregnancy: Int = 0,
    val upcomingEddCount: Int = 0
)

data class ChildSummaryData(
    val nutritionPercent: Int = 0,
    val totalChildren: Int = 0,
    val normalGrowthCount: Int = 0,
    val mamCount: Int = 0,
    val samCount: Int = 0
)

data class VaccinationSummaryData(
    val coveragePercent: Int = 0,
    val completedDoses: Int = 0,
    val pendingDoses: Int = 0,
    val overdueDoses: Int = 0
)

data class TelemedicineSummaryData(
    val visitsToday: Int = 0,
    val completedConsults: Int = 0,
    val dueToday: Int = 0,
    val overdueFollowUps: Int = 0,
    val upcomingFollowUps: Int = 0,
    val totalConsultations: Int = 0
)

data class RecentActivityItem(
    val id: String? = null,
    val module: String? = null,
    val title: String? = null,
    val detail: String? = null,
    val timestamp: String? = null
)

data class VillageStat(
    val village: String = "Sub-Center",
    val patients: Int = 0,
    val pregnant: Int = 0,
    val children: Int = 0,
    val highRisk: Int = 0,
    val vaxDue: Int = 0
)

data class FollowUpEvent(
    val id: String? = null,
    val date: String? = null,
    val title: String? = null,
    val reminderType: String? = null,
    val village: String? = null,
    val patient: String? = null,
    val patientId: String? = null,
    val patientName: String? = null,
    val disease: String? = null,
    val status: String? = null,
    val type: String? = null,
    val followUpDate: String? = null
)

data class ChartPoint(
    val name: String? = null,
    val category: String? = null,
    val status: String? = null,
    val level: String? = null,
    val village: String? = null,
    val month: String? = null,
    val value: Int = 0,
    val count: Int = 0
) {
    fun getLabel(): String {
        return (month ?: name ?: category ?: status ?: level ?: village ?: "").trim()
    }
    fun getVal(): Int {
        return if (count > 0) count else value
    }
}

data class ChartsData(
    val genderDistribution: List<ChartPoint>? = null,
    val villageDistribution: List<ChartPoint>? = null,
    val registrationTrend: List<ChartPoint>? = null,
    val vaccinationTrend: List<ChartPoint>? = null,
    val vaccinationCoverage: List<ChartPoint>? = null,
    val maternalHealthDistribution: List<ChartPoint>? = null,
    val maternalRisk: List<ChartPoint>? = null,
    val childNutritionDistribution: List<ChartPoint>? = null,
    val childNutrition: List<ChartPoint>? = null,
    val aiRiskDistribution: List<ChartPoint>? = null
)

data class CommandCenterResponse(
    val summary: CommandCenterSummary? = null,
    val stats: CommandCenterSummary? = null,
    val alerts: List<EmergencyAlert>? = null,
    val aiSummary: AiSummaryData? = null,
    val maternalSummary: MaternalSummaryData? = null,
    val childSummary: ChildSummaryData? = null,
    val vaccinationSummary: VaccinationSummaryData? = null,
    val telemedicineSummary: TelemedicineSummaryData? = null,
    val villageStats: List<VillageStat>? = null,
    val followUps: List<FollowUpEvent>? = null,
    val todaysFollowUpsList: List<FollowUpEvent>? = null,
    val recentActivities: List<RecentActivityItem>? = null,
    val charts: ChartsData? = null,
    val workerId: String? = null,
    val lastUpdated: String? = null
)

data class Patient(
    @SerializedName("_id") val id: String? = null,
    val patientName: String? = null,
    val fullName: String? = null,
    val patientId: String? = null,
    val age: Int = 0,
    val gender: String? = null,
    val village: String? = null,
    val phone: String? = null,
    val mobileNumber: String? = null,
    val bloodGroup: String? = null,
    val medicalHistory: String? = null,
    val allergies: String? = null,
    val currentMedication: String? = null,
    val emergencyContact: String? = null,
    val address: String? = null,
    val photoUrl: String? = null,
    val heightCm: String? = null,
    val weightKg: String? = null,
    val systolic: String? = null,
    val diastolic: String? = null,
    val bloodSugar: String? = null,
    val hemoglobin: String? = null,
    val category: String? = null,
    val isPregnant: Any? = null,
    val pregnancyStatus: String? = null,
    val riskLevel: String? = null,
    val vaccinationStatus: String? = null,
    val workerId: String? = null,
    val createdAt: String? = null
) {
    fun getDisplayName(): String {
        return (fullName ?: patientName ?: "Unknown Patient").trim()
    }

    fun getDisplayPhone(): String {
        return (phone ?: mobileNumber ?: "N/A").trim()
    }

    fun getDisplayId(): String {
        return (patientId ?: id ?: "PAT").trim()
    }

    fun getDisplayVillage(): String {
        return (village ?: "Sakibanda").trim()
    }
}

data class ClinicalMeasurements(
    val temperature: String? = null,
    val systolic: String? = null,
    val diastolic: String? = null,
    val pulse: String? = null,
    val spo2: String? = null,
    val weight: String? = null,
    val bloodSugar: String? = null,
    val hb: String? = null
)

data class HomeVisitRequest(
    val visitId: String? = null,
    val consultationId: String? = null,
    val patientName: String? = null,
    val patient_name: String? = null,
    val patientId: String? = null,
    val patient_id: String? = null,
    val workerId: String? = null,
    val worker_id: String? = null,
    val village: String? = null,
    val visitDate: String? = null,
    val visit_date: String? = null,
    val reasonForVisit: String? = null,
    val reason_for_visit: String? = null,
    val visitReason: String? = null,
    val customReason: String? = null,
    val symptomsObserved: String? = null,
    val symptoms_observed: String? = null,
    val clinicalMeasurements: ClinicalMeasurements? = null,
    val temperature: String? = null,
    val systolic: String? = null,
    val diastolic: String? = null,
    val pulse: String? = null,
    val spo2: String? = null,
    val weight: String? = null,
    val bloodSugar: String? = null,
    val hb: String? = null,
    val bodyTemperature: String? = null,
    val bloodPressure: String? = null,
    val pulseRate: String? = null,
    val oxygenLevel: String? = null,
    val bodyWeight: String? = null,
    val medicationAdherence: String? = null,
    val medication_adherence: String? = null,
    val medicationAdherenceNotes: String? = null,
    val medicationNotes: String? = null,
    val generalObservations: String? = null,
    val general_observations: String? = null,
    val notes: String? = null,
    val referralStatus: String? = null,
    val referral_status: String? = null,
    val referralNotes: String? = null,
    val nextFollowUpDate: String? = null,
    val next_follow_up_date: String? = null,
    val followUpStatus: String? = null,
    val follow_up_status: String? = null
)

data class HomeVisitRecord(
    @SerializedName("_id") val id: String? = null,
    val visitId: String? = null,
    val patientName: String? = null,
    val patient_name: String? = null,
    val patientId: String? = null,
    val patient_id: String? = null,
    val workerId: String? = null,
    val worker_id: String? = null,
    val village: String? = null,
    val visitDate: String? = null,
    val visit_date: String? = null,
    val reasonForVisit: String? = null,
    val reason_for_visit: String? = null,
    val visitReason: String? = null,
    val customReason: String? = null,
    val symptomsObserved: String? = null,
    val symptoms_observed: String? = null,
    val clinicalMeasurements: ClinicalMeasurements? = null,
    val temperature: String? = null,
    val systolic: String? = null,
    val diastolic: String? = null,
    val pulse: String? = null,
    val spo2: String? = null,
    val weight: String? = null,
    val bloodSugar: String? = null,
    val hb: String? = null,
    val bodyTemperature: String? = null,
    val bloodPressure: String? = null,
    val pulseRate: String? = null,
    val oxygenLevel: String? = null,
    val bodyWeight: String? = null,
    val medicationAdherence: String? = null,
    val medication_adherence: String? = null,
    val medicationAdherenceNotes: String? = null,
    val medicationNotes: String? = null,
    val generalObservations: String? = null,
    val general_observations: String? = null,
    val notes: String? = null,
    val referralStatus: String? = null,
    val referral_status: String? = null,
    val referralNotes: String? = null,
    val nextFollowUpDate: String? = null,
    val next_follow_up_date: String? = null,
    val followUpStatus: String? = null,
    val follow_up_status: String? = null,
    val createdAt: String? = null,
    val updatedAt: String? = null
) {
    fun getDisplayId(): String = (visitId ?: id ?: "HV").trim()
    fun getDisplayPatientId(): String = (patientId ?: patient_id ?: "PAT").trim()
    fun getDisplayPatientName(): String = (patientName ?: patient_name ?: "Patient").trim()
    fun getDisplayWorkerId(): String = (workerId ?: worker_id ?: "ASH-1001").trim()
    fun getDisplayVillage(): String = (village ?: "Sakibanda").trim()
    fun getDisplayVisitDate(): String = (visitDate ?: visit_date ?: "").trim()
    fun getDisplayReason(): String = (reasonForVisit ?: reason_for_visit ?: visitReason ?: customReason ?: "Routine Follow-up").trim()
    fun getDisplaySymptoms(): String = (symptomsObserved ?: symptoms_observed ?: "None").trim()
    fun getDisplayMedicationAdherence(): String = (medicationAdherence ?: medication_adherence ?: "Taking regularly").trim()
    fun getDisplayGeneralObservations(): String = (generalObservations ?: general_observations ?: notes ?: "").trim()
    fun getDisplayReferralStatus(): String = (referralStatus ?: referral_status ?: "No Referral").trim()
    fun getDisplayNextFollowUpDate(): String = (nextFollowUpDate ?: next_follow_up_date ?: "").trim()
    
    fun fetchTemperature(): String = (clinicalMeasurements?.temperature ?: temperature ?: bodyTemperature ?: "").trim()
    fun fetchSystolic(): String = (clinicalMeasurements?.systolic ?: systolic ?: "").trim()
    fun fetchDiastolic(): String = (clinicalMeasurements?.diastolic ?: diastolic ?: "").trim()
    fun getBpDisplay(): String {
        val sys = fetchSystolic()
        val dia = fetchDiastolic()
        if (sys.isNotBlank() && dia.isNotBlank()) return "$sys/$dia"
        return (bloodPressure ?: "").trim()
    }
    fun fetchPulse(): String = (clinicalMeasurements?.pulse ?: pulse ?: pulseRate ?: "").trim()
    fun fetchSpo2(): String = (clinicalMeasurements?.spo2 ?: spo2 ?: oxygenLevel ?: "").trim()
    fun fetchWeight(): String = (clinicalMeasurements?.weight ?: weight ?: bodyWeight ?: "").trim()
    fun fetchBloodSugar(): String = (clinicalMeasurements?.bloodSugar ?: bloodSugar ?: "").trim()
    fun fetchHb(): String = (clinicalMeasurements?.hb ?: hb ?: "").trim()

    fun getComputedFollowUpStatus(): String {
        val st = (followUpStatus ?: follow_up_status ?: "").trim()
        if (st.equals("Completed", ignoreCase = true)) return "Completed"
        val nfd = getDisplayNextFollowUpDate()
        if (nfd.isBlank()) return "Not Scheduled"
        val todayStr = java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US).format(java.util.Date())
        val nfdClean = nfd.take(10)
        return when {
            nfdClean < todayStr -> "Overdue"
            nfdClean == todayStr -> "Due Today"
            else -> "Upcoming"
        }
    }
}

data class RiskPredictRequest(
    val patientName: String,
    val patientId: String? = null,
    val age: Double,
    val gender: String,
    val village: String? = null,
    val weight: Double,
    val height: Double,
    val systolic: Double,
    val diastolic: Double,
    val sugar: Double,
    val hb: Double,
    val isPregnant: Boolean = false,
    val childGrowthStatus: String = "Normal",
    val workerId: String? = null
)

data class RiskPredictResponse(
    val message: String? = null,
    val risk_level: String? = null,
    val risk_score: Any? = null,
    val risk_factors: List<String>? = null,
    val recommendations: List<String>? = null,
    val model_version: String? = null,
    val assessment: Map<String, Any>? = null
) {
    fun getScoreValue(): Int {
        return when (risk_score) {
            is Number -> risk_score.toInt()
            is String -> risk_score.toDoubleOrNull()?.toInt() ?: 0
            else -> 0
        }
    }
}

data class RiskRecord(
    @SerializedName("_id") val id: String? = null,
    val recordId: String? = null,
    val patientName: String? = null,
    val name: String? = null,
    val patientId: String? = null,
    val age: Any? = null,
    val gender: String? = null,
    val village: String? = null,
    val patientType: String? = null,
    val weight: Any? = null,
    val height: Any? = null,
    val bmi: Any? = null,
    val systolic: Any? = null,
    val diastolic: Any? = null,
    val sugar: Any? = null,
    val hb: Any? = null,
    val isPregnant: Any? = null,
    val childGrowthStatus: String? = null,
    val medicalHistory: String? = null,
    val riskLevel: String? = null,
    val overallLevel: String? = null,
    val riskScore: Any? = null,
    val overallScore: Any? = null,
    val possibleCondition: String? = null,
    val recommendation: String? = null,
    val priority: String? = null,
    val analyzedAt: String? = null,
    val createdAt: String? = null,
    val updatedAt: String? = null,
    val workerId: String? = null,
    val assessment: Map<String, Any?>? = null
) {
    fun getDisplayId(): String {
        return id ?: recordId ?: patientId ?: "REC-101"
    }

    fun getDisplayPatientId(): String {
        return (patientId ?: id ?: "PAT-101").trim()
    }

    fun getDisplayPatientName(): String {
        return (patientName ?: name ?: "Patient").trim()
    }

    fun getDisplayVillage(): String {
        return (village ?: "Sakibanda").trim()
    }

    fun getDisplayAge(): String {
        val a = age
        return when (a) {
            is Number -> a.toInt().toString()
            is String -> a.ifBlank { "30" }
            else -> "30"
        }
    }

    fun getDisplayGender(): String {
        return (gender ?: "Female").trim()
    }

    fun getDisplayPatientType(): String {
        if (!patientType.isNull_or_blank()) return patientType!!
        val pregStr = isPregnant?.toString()?.lowercase() ?: ""
        if (pregStr == "true" || pregStr == "yes" || pregStr == "1.0" || pregStr == "1") return "Maternal Health"
        val cgs = childGrowthStatus ?: ""
        val ageVal = getDisplayAge().toDoubleOrNull() ?: 30.0
        if ((cgs.isNotBlank() && cgs != "Normal" && cgs != "Normal Growth") || ageVal <= 12.0) return "Child Health"
        return "General Patient"
    }

    fun getNormalizedLevel(): String {
        val raw = (overallLevel ?: riskLevel ?: assessment?.get("overallLevel")?.toString() ?: assessment?.get("riskLevel")?.toString() ?: "").uppercase().trim()
        if (raw.contains("HIGH")) return "HIGH"
        if (raw.contains("MED") || raw.contains("MODERATE")) return "MEDIUM"
        return "LOW"
    }

    fun getDisplayLevel(): String {
        return when (getNormalizedLevel()) {
            "HIGH" -> "High"
            "MEDIUM" -> "Moderate"
            else -> "Low"
        }
    }

    fun getDisplayScore(): Int {
        val sc = overallScore ?: riskScore ?: assessment?.get("overallScore") ?: assessment?.get("riskScore") ?: 0
        return when (sc) {
            is Number -> sc.toInt()
            is String -> sc.toDoubleOrNull()?.toInt() ?: 0
            else -> 0
        }
    }

    fun getDisplayCondition(): String {
        val cond = (possibleCondition ?: assessment?.get("possibleCondition")?.toString() ?: "").trim()
        return if (cond.isNotBlank()) cond else "Stable Physiological Vitals"
    }

    fun getDisplayRecommendation(): String {
        val rec = (recommendation ?: assessment?.get("recommendation")?.toString() ?: "").trim()
        return if (rec.isNotBlank()) rec else "Routine ASHA doorstep follow-up & PHC monitoring"
    }

    fun getDisplayDate(): String {
        val d = analyzedAt ?: createdAt ?: updatedAt ?: assessment?.get("analyzedAt")?.toString() ?: ""
        return if (d.length >= 10) d.take(10) else "2026-08-22"
    }

    fun getDisplayWorkerId(): String {
        return (workerId ?: "ASH-1001").trim()
    }

    fun getModelEngine(): String {
        return (assessment?.get("modelVersion")?.toString() ?: "1.0.0-RandomForest").trim()
    }

    fun fetchSystolic(): String {
        val sys = systolic ?: assessment?.get("systolic") ?: "120"
        return sys.toString().takeWhile { it != '.' }
    }

    fun fetchDiastolic(): String {
        val dia = diastolic ?: assessment?.get("diastolic") ?: "80"
        return dia.toString().takeWhile { it != '.' }
    }

    fun fetchSugar(): String {
        val s = sugar ?: assessment?.get("sugar") ?: "95"
        return s.toString()
    }

    fun fetchHb(): String {
        val h = hb ?: assessment?.get("hb") ?: "12.5"
        return h.toString()
    }

    fun fetchBmi(): String {
        val b = bmi ?: assessment?.get("bmi") ?: "22.0"
        return b.toString()
    }

    // Disease Risk Indicators matching Web aiRiskHelpers.js
    fun isHypertensionRisk(): Boolean {
        val sys = fetchSystolic().toDoubleOrNull() ?: 120.0
        val dia = fetchDiastolic().toDoubleOrNull() ?: 80.0
        if (sys >= 140.0 || dia >= 90.0) return true
        val cond = getDisplayCondition().lowercase()
        return cond.contains("hypertension") || cond.contains("bp") || cond.contains("blood pressure")
    }

    fun isDiabetesRisk(): Boolean {
        val sug = fetchSugar().toDoubleOrNull() ?: 95.0
        if (sug >= 126.0) return true
        val cond = getDisplayCondition().lowercase()
        return cond.contains("diabetes") || cond.contains("sugar")
    }

    fun isAnemiaRisk(): Boolean {
        val h = fetchHb().toDoubleOrNull() ?: 12.5
        if (h in 0.1..10.9) return true
        val cond = getDisplayCondition().lowercase()
        return cond.contains("anemia")
    }

    fun isObesityRisk(): Boolean {
        val b = fetchBmi().toDoubleOrNull() ?: 22.0
        if (b >= 25.0) return true
        val cond = getDisplayCondition().lowercase()
        return cond.contains("obesity") || cond.contains("overweight")
    }

    fun isPregnancyRisk(): Boolean {
        val pregStr = isPregnant?.toString()?.lowercase() ?: ""
        if (pregStr == "true" || pregStr == "yes" || pregStr == "1.0" || pregStr == "1") return true
        val cond = getDisplayCondition().lowercase()
        return cond.contains("pregnancy") || cond.contains("maternal") || cond.contains("preeclampsia")
    }

    fun isChildMalnutritionRisk(): Boolean {
        val cgs = childGrowthStatus ?: ""
        if (cgs.isNotBlank() && cgs != "Normal" && cgs != "Normal Growth") return true
        val cond = getDisplayCondition().lowercase()
        return cond.contains("malnutrition") || cond.contains("sam") || cond.contains("mam")
    }
}

private fun String?.isNull_or_blank(): Boolean = this == null || this.isBlank()

data class MaternalRecord(
    @SerializedName("_id") val id: String? = null,
    val maternalId: String? = null,
    val motherId: String? = null,
    val patientId: String? = null,
    val motherName: String? = null,
    val patientName: String? = null,
    val fullName: String? = null,
    val name: String? = null,
    val age: Int = 0,
    val village: String? = null,
    val mobile: String? = null,
    val phone: String? = null,
    val mobileNumber: String? = null,
    val pregnancyMonth: Int = 0,
    val lmp: String? = null,
    val edd: String? = null,
    val bloodGroup: String? = null,
    val weight: Double = 0.0,
    val bloodPressure: String? = null,
    val hemoglobin: Double = 0.0,
    val ancVisits: Int = 0,
    val ancCheckupsCompleted: Int = 0,
    val ironTablets: Boolean = false,
    val ifaTabletsIssued: Boolean = false,
    val highRisk: Boolean = false,
    val riskStatus: String? = null,
    val riskLevel: String? = null,
    val remarks: String? = null,
    val clinicalRemarks: String? = null,
    val notes: String? = null,
    val gestationalAgeWeeks: Int = 0,
    val gravida: String? = null,
    val para: String? = null,
    val nextAncDate: String? = null,
    val nextVisit: String? = null,
    val workerId: String? = null,
    val createdAt: String? = null,
    val updatedAt: String? = null
) {
    fun getDisplayName(): String {
        return (motherName ?: patientName ?: fullName ?: name ?: "Maternal Patient").trim()
    }
    fun getDisplayId(): String {
        return (maternalId ?: motherId ?: patientId ?: id ?: "MTR").trim()
    }
    fun getDisplayPhone(): String {
        return (mobile ?: phone ?: mobileNumber ?: "N/A").trim()
    }
    fun getDisplayRisk(): String {
        return if (highRisk || (riskStatus ?: "").contains("High", ignoreCase = true)) "High Risk" else "Normal"
    }
    fun isHighRisk(): Boolean {
        return highRisk || (riskStatus ?: "").contains("High", ignoreCase = true)
    }
    fun getAncCount(): Int {
        return if (ancVisits > 0) ancVisits else ancCheckupsCompleted
    }
    fun getDisplayHemoglobin(): String {
        return if (hemoglobin > 0.0) "$hemoglobin g/dL" else "N/A"
    }
    fun getDisplayBp(): String {
        return bloodPressure?.takeIf { it.isNotBlank() } ?: "120/80"
    }
    fun getDisplayWeight(): String {
        return if (weight > 0.0) "$weight kg" else "N/A"
    }
    fun getDisplayRemarks(): String {
        return (remarks ?: clinicalRemarks ?: notes ?: "No clinical remarks").trim()
    }
}

data class ChildRecord(
    @SerializedName("_id") val id: String? = null,
    val childId: String? = null,
    val patientId: String? = null,
    val childName: String? = null,
    val name: String? = null,
    val fullName: String? = null,
    val age: Int = 0,
    val ageMonths: Int = 0,
    val gender: String? = null,
    val village: String? = null,
    val motherName: String? = null,
    val parentName: String? = null,
    val guardianName: String? = null,
    val dob: String? = null,
    val bloodGroup: String? = null,
    val birthWeight: Double = 0.0,
    val weight: Double = 0.0,
    val currentWeight: Double = 0.0,
    val height: Double = 0.0,
    val growthStatus: String? = null,
    val nutritionStatus: String? = null,
    val healthStatus: String? = null,
    val vaccinationStatus: String? = null,
    val vaccinationStage: String? = null,
    val vaccineName: String? = null,
    val nextVaccine: String? = null,
    val nextVaccineDate: String? = null,
    val nextVaccineDueDate: String? = null,
    val allergies: String? = null,
    val medicalHistory: String? = null,
    val doctorNotes: String? = null,
    val clinicalNotes: String? = null,
    val workerId: String? = null,
    val createdAt: String? = null,
    val updatedAt: String? = null
) {
    fun getDisplayName(): String {
        return (childName ?: name ?: fullName ?: "Child Patient").trim()
    }
    fun getDisplayId(): String {
        return (childId ?: patientId ?: id ?: "CHD").trim()
    }
    fun getDisplayMother(): String {
        return (motherName ?: parentName ?: guardianName ?: "N/A").trim()
    }
    fun getDisplayGrowth(): String {
        return (growthStatus ?: nutritionStatus ?: healthStatus ?: "Normal").trim()
    }
    fun getDisplayWeight(): Double {
        return if (weight > 0) weight else currentWeight
    }
    fun isMAM(): Boolean {
        val s = getDisplayGrowth()
        return s.equals("MAM", ignoreCase = true) || s.contains("Moderate", ignoreCase = true) || (s.contains("Underweight", ignoreCase = true) && !s.contains("Severe", ignoreCase = true))
    }
    fun isSAM(): Boolean {
        val s = getDisplayGrowth()
        return s.equals("SAM", ignoreCase = true) || s.contains("Severe", ignoreCase = true) || s.contains("High Risk", ignoreCase = true)
    }
}

data class VaccinationRecord(
    @SerializedName("_id") val id: String? = null,
    val vaccinationId: String? = null,
    val vaccination_id: String? = null,
    val childId: String? = null,
    val child_id: String? = null,
    val patientId: String? = null,
    val childName: String? = null,
    val child_name: String? = null,
    val patientName: String? = null,
    val motherName: String? = null,
    val mother_name: String? = null,
    val parentName: String? = null,
    val dateOfBirth: String? = null,
    val date_of_birth: String? = null,
    val dob: String? = null,
    val childAge: String? = null,
    val child_age: String? = null,
    val age: String? = null,
    val village: String? = null,
    val gender: String? = null,
    val vaccineStage: String? = null,
    val vaccination_stage: String? = null,
    val doseNumber: String? = null,
    val vaccineName: String? = null,
    val vaccine_name: String? = null,
    val vaccine: String? = null,
    val scheduledDueDate: String? = null,
    val scheduled_due_date: String? = null,
    val dueDate: String? = null,
    val scheduledDate: String? = null,
    val nextDueDate: String? = null,
    val administeredDate: String? = null,
    val administered_date: String? = null,
    val vaccinationDate: String? = null,
    val status: String? = null,
    val healthCenterPhc: String? = null,
    val health_center_phc: String? = null,
    val healthCenter: String? = null,
    val vaccineBatchNumber: String? = null,
    val vaccine_batch_number: String? = null,
    val batchNumber: String? = null,
    val administeredBy: String? = null,
    val administered_by: String? = null,
    val remarks: String? = null,
    val clinical_notes: String? = null,
    val notes: String? = null,
    val workerId: String? = null,
    val worker_id: String? = null,
    val createdAt: String? = null,
    val created_at: String? = null,
    val updatedAt: String? = null,
    val updated_at: String? = null
) {
    fun getDisplayName(): String {
        return (childName ?: child_name ?: patientName ?: "Child Patient").trim()
    }
    fun getDisplayId(): String {
        return (vaccinationId ?: vaccination_id ?: id ?: patientId ?: "VAC").trim()
    }
    fun getDisplayMotherName(): String {
        return (motherName ?: mother_name ?: parentName ?: "N/A").trim()
    }
    fun getDisplayChildId(): String {
        return (childId ?: child_id ?: patientId ?: "CHD-1001").trim()
    }
    fun getDisplayDob(): String {
        return (dob ?: date_of_birth ?: dateOfBirth ?: "").trim()
    }
    fun getDisplayAge(): String {
        return (age ?: childAge ?: child_age ?: "").trim()
    }
    fun getDisplayGender(): String {
        return (gender ?: "Male").trim()
    }
    fun getDisplayVillage(): String {
        return (village ?: "Sub-Center").trim()
    }
    fun getDisplayStage(): String {
        return (vaccineStage ?: vaccination_stage ?: doseNumber ?: "At Birth").trim()
    }
    fun getDisplayVaccine(): String {
        return (vaccineName ?: vaccine_name ?: vaccine ?: "BCG").trim()
    }
    fun getDisplayDueDate(): String {
        return (dueDate ?: scheduledDate ?: scheduled_due_date ?: nextDueDate ?: "").trim()
    }
    fun getDisplayAdministeredDate(): String {
        return (administeredDate ?: administered_date ?: vaccinationDate ?: "").trim()
    }
    fun getDisplayHealthCenter(): String {
        return (healthCenter ?: health_center_phc ?: healthCenterPhc ?: "Primary Health Center (PHC)").trim()
    }
    fun getDisplayBatchNumber(): String {
        return (batchNumber ?: vaccine_batch_number ?: vaccineBatchNumber ?: "VAC-BATCH-01").trim()
    }
    fun getDisplayAdministeredBy(): String {
        return (administeredBy ?: administered_by ?: "ASHA Worker").trim()
    }
    fun getDisplayRemarks(): String {
        return (remarks ?: clinical_notes ?: notes ?: "").trim()
    }
    fun getDisplayStatus(): String {
        val admin = getDisplayAdministeredDate()
        val sched = getDisplayDueDate()
        val rawSt = (status ?: "").trim()
        if (admin.isNotBlank()) return "Completed"
        if (rawSt.equals("Completed", ignoreCase = true) || rawSt.equals("Given", ignoreCase = true)) return "Completed"
        if (sched.isNotBlank()) {
            val todayStr = java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US).format(java.util.Date())
            val schedClean = sched.split("T")[0]
            if (schedClean < todayStr) return "Overdue"
            if (schedClean == todayStr) return "Due Today"
            return "Upcoming"
        }
        return if (rawSt.isNotBlank()) rawSt else "Upcoming"
    }
}

data class ConsultationRecord(
    @SerializedName("_id") val id: String? = null,
    val consultationId: String? = null,
    val patientId: String? = null,
    val patientName: String? = null,
    val age: Any? = null,
    val gender: String? = null,
    val bloodGroup: String? = null,
    val village: String? = null,
    val phone: String? = null,
    val medicalHistory: String? = null,
    val allergies: String? = null,
    val doctorName: String? = null,
    val specialization: String? = null,
    val hospital: String? = null,
    val consultationType: String? = null,
    val workerId: String? = null,
    val workerName: String? = null,
    val consultationDate: String? = null,
    val visitNumber: Any? = null,
    val chiefComplaint: String? = null,
    val symptoms: String? = null,
    val diagnosis: String? = null,
    val disease: String? = null,
    val prescription: String? = null,
    val temperature: String? = null,
    val bloodPressure: String? = null,
    val pulseRate: String? = null,
    val oxygenSaturation: String? = null,
    val weight: String? = null,
    val height: String? = null,
    val bloodSugar: String? = null,
    val medications: String? = null,
    val treatment: String? = null,
    val doctorAdvice: String? = null,
    val followUpDate: String? = null,
    val notes: String? = null,
    val status: String? = null,
    val createdAt: String? = null
) {
    fun getDisplayId(): String {
        return (consultationId ?: id ?: "CNS").trim()
    }
    fun getDisplayCategory(): String {
        return (status ?: "Routine Visit").trim()
    }
    fun getDisplayDiagnosis(): String {
        return (disease ?: diagnosis ?: "General Health Checkup").trim()
    }
    fun getDisplaySymptoms(): String {
        return (chiefComplaint.takeIf { !it.isNullOrBlank() } ?: symptoms.takeIf { !it.isNullOrBlank() } ?: "Routine Examination").trim()
    }
}

data class AddConsultationRequest(
    val patientId: String,
    val patientName: String? = null,
    val age: Int? = null,
    val gender: String? = null,
    val bloodGroup: String? = null,
    val village: String? = null,
    val phone: String? = null,
    val medicalHistory: String? = null,
    val allergies: String? = null,
    val doctorName: String? = "Dr. Priya Sharma",
    val specialization: String? = "General Physician",
    val hospital: String? = "Government Hospital",
    val consultationType: String? = "In-Person",
    val workerId: String? = "ASH-1001",
    val workerName: String? = "ASHA Worker",
    val consultationDate: String? = null,
    val visitNumber: Int? = null,
    val chiefComplaint: String? = null,
    val symptoms: String? = null,
    val diagnosis: String? = null,
    val disease: String? = null,
    val prescription: String? = null,
    val temperature: String? = null,
    val bloodPressure: String? = null,
    val pulseRate: String? = null,
    val oxygenSaturation: String? = null,
    val weight: String? = null,
    val height: String? = null,
    val bloodSugar: String? = null,
    val medications: String? = null,
    val treatment: String? = null,
    val doctorAdvice: String? = null,
    val followUpDate: String? = null,
    val notes: String? = null,
    val status: String? = "Routine Visit",
    val consultationStatus: String? = "Routine Visit"
)

data class UpdateConsultationRequest(
    val patientId: String? = null,
    val patientName: String? = null,
    val age: Int? = null,
    val gender: String? = null,
    val bloodGroup: String? = null,
    val village: String? = null,
    val phone: String? = null,
    val medicalHistory: String? = null,
    val allergies: String? = null,
    val doctorName: String? = null,
    val consultationDate: String? = null,
    val chiefComplaint: String? = null,
    val symptoms: String? = null,
    val diagnosis: String? = null,
    val disease: String? = null,
    val prescription: String? = null,
    val temperature: String? = null,
    val bloodPressure: String? = null,
    val pulseRate: String? = null,
    val oxygenSaturation: String? = null,
    val weight: String? = null,
    val height: String? = null,
    val bloodSugar: String? = null,
    val medications: String? = null,
    val treatment: String? = null,
    val doctorAdvice: String? = null,
    val followUpDate: String? = null,
    val notes: String? = null,
    val status: String? = null,
    val consultationStatus: String? = null
)

data class UpdatePatientRequest(
    val fullName: String? = null,
    val patientName: String? = null,
    val age: Int? = null,
    val gender: String? = null,
    val village: String? = null,
    val phone: String? = null,
    val mobileNumber: String? = null,
    val bloodGroup: String? = null,
    val heightCm: String? = null,
    val weightKg: String? = null,
    val systolic: String? = null,
    val diastolic: String? = null,
    val bloodSugar: String? = null,
    val hemoglobin: String? = null,
    val emergencyContact: String? = null,
    val address: String? = null,
    val medicalHistory: String? = null,
    val allergies: String? = null,
    val currentMedication: String? = null,
    val currentMedications: String? = null,
    val photoUrl: String? = null,
    val status: String? = null,
    val pregnancyStatus: String? = null,
    val isPregnant: Boolean? = null
)

data class UpdateMaternalRequest(
    val motherName: String? = null,
    val patientName: String? = null,
    val fullName: String? = null,
    val age: Int? = null,
    val village: String? = null,
    val mobile: String? = null,
    val phone: String? = null,
    val mobileNumber: String? = null,
    val pregnancyMonth: Int? = null,
    val lmp: String? = null,
    val edd: String? = null,
    val lmpDate: String? = null,
    val eddDate: String? = null,
    val bloodGroup: String? = null,
    val weight: Double? = null,
    val bloodPressure: String? = null,
    val hemoglobin: Double? = null,
    val ancVisits: Int? = null,
    val ancCheckupsCompleted: Int? = null,
    val ancVisitsCount: Int? = null,
    val ironTablets: Boolean? = null,
    val highRisk: Boolean? = null,
    val riskStatus: String? = null,
    val riskFactor: String? = null,
    val remarks: String? = null,
    val clinicalRemarks: String? = null,
    val status: String? = null,
    val notes: String? = null
)

data class UpdateChildRequest(
    val childName: String? = null,
    val name: String? = null,
    val fullName: String? = null,
    val motherName: String? = null,
    val parentName: String? = null,
    val guardianName: String? = null,
    val dob: String? = null,
    val gender: String? = null,
    val village: String? = null,
    val age: Int? = null,
    val ageMonths: Int? = null,
    val bloodGroup: String? = null,
    val birthWeight: Double? = null,
    val weight: Double? = null,
    val currentWeight: Double? = null,
    val weightKg: String? = null,
    val height: Double? = null,
    val heightCm: String? = null,
    val growthStatus: String? = null,
    val nutritionStatus: String? = null,
    val healthStatus: String? = null,
    val vaccinationStatus: String? = null,
    val vaccinationStage: String? = null,
    val vaccineName: String? = null,
    val nextVaccine: String? = null,
    val nextVaccineDate: String? = null,
    val nextVaccineDueDate: String? = null,
    val allergies: String? = null,
    val medicalHistory: String? = null,
    val doctorNotes: String? = null,
    val clinicalNotes: String? = null,
    val status: String? = null,
    val notes: String? = null
)

data class UpdateVaccinationRequest(
    val childId: String? = null,
    val child_id: String? = null,
    val childName: String? = null,
    val child_name: String? = null,
    val patientName: String? = null,
    val motherName: String? = null,
    val mother_name: String? = null,
    val parentName: String? = null,
    val dob: String? = null,
    val date_of_birth: String? = null,
    val age: String? = null,
    val child_age: String? = null,
    val village: String? = null,
    val gender: String? = null,
    val vaccineStage: String? = null,
    val vaccination_stage: String? = null,
    val doseNumber: String? = null,
    val vaccineName: String? = null,
    val vaccine_name: String? = null,
    val vaccine: String? = null,
    val dueDate: String? = null,
    val scheduledDate: String? = null,
    val scheduled_due_date: String? = null,
    val administeredDate: String? = null,
    val administered_date: String? = null,
    val vaccinationDate: String? = null,
    val givenDate: String? = null,
    val healthCenter: String? = null,
    val health_center_phc: String? = null,
    val batchNumber: String? = null,
    val vaccine_batch_number: String? = null,
    val administeredBy: String? = null,
    val administered_by: String? = null,
    val remarks: String? = null,
    val clinical_notes: String? = null,
    val notes: String? = null,
    val status: String? = null
)

data class UpdateHomeVisitRequest(
    val visitReason: String? = null,
    val symptomsObserved: String? = null,
    val bodyTemperature: String? = null,
    val bloodPressure: String? = null,
    val pulseRate: String? = null,
    val oxygenLevel: String? = null,
    val bodyWeight: String? = null,
    val bloodSugar: String? = null,
    val medicationAdherence: String? = null,
    val notes: String? = null,
    val followUpRequired: Boolean? = null
)

data class UpdateProfileRequest(
    val name: String? = null,
    val fullName: String? = null,
    val email: String? = null,
    val phone: String? = null,
    val assignedVillages: List<String>? = null,
    val phc: String? = null,
    val district: String? = null
)

data class StatusBreakdown(
    val completed: Int = 0,
    val due_today: Int = 0,
    val upcoming: Int = 0,
    val overdue: Int = 0
)

data class MonthlyTrendItem(
    val month: String = "",
    val count: Int = 0
)

data class ImmunizationAnalyticsResponse(
    val status_breakdown: StatusBreakdown = StatusBreakdown(),
    val monthly_trend: List<MonthlyTrendItem> = emptyList(),
    val vaccine_distribution: Map<String, Int> = emptyMap(),
    val village_coverage: Map<String, Int> = emptyMap()
)

data class SyncItemPayload(
    @SerializedName("operation_id") val operationId: String,
    @SerializedName("entity_type") val entityType: String,
    @SerializedName("operation") val operation: String = "CREATE",
    @SerializedName("record_id") val recordId: String,
    @SerializedName("payload") val payload: Map<String, Any?>
)

data class SyncSingleResponse(
    val success: Boolean = false,
    @SerializedName("operation_id") val operationId: String? = null,
    @SerializedName("entity_type") val entityType: String? = null,
    @SerializedName("record_id") val recordId: String? = null,
    val message: String? = null,
    val error: String? = null,
    @SerializedName("profilePhotoUrl") val profilePhotoUrl: String? = null
)

data class BatchSyncRequest(
    val records: List<SyncItemPayload>
)

data class BatchSyncResponse(
    val success: Boolean = false,
    val synced_count: Int = 0,
    val failed_count: Int = 0,
    val results: List<SyncSingleResponse> = emptyList(),
    val last_sync_timestamp: String? = null
)
