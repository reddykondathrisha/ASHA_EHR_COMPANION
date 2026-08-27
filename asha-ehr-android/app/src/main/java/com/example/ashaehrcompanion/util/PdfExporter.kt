package com.example.ashaehrcompanion.util

import android.content.Context
import android.content.Intent
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.pdf.PdfDocument
import android.print.PrintAttributes
import android.print.PrintManager
import androidx.core.content.FileProvider
import java.io.File
import java.io.FileOutputStream
import java.io.FileWriter
import java.text.SimpleDateFormat
import java.util.*

object PdfExporter {

    fun generateReportPdf(
        context: Context,
        reportTitle: String,
        workerId: String,
        contentLines: List<String>
    ): File? {
        return try {
            val pdfDocument = PdfDocument()
            val pageInfo = PdfDocument.PageInfo.Builder(595, 842, 1).create() // A4 Size (points)
            val page = pdfDocument.startPage(pageInfo)
            val canvas: Canvas = page.canvas

            val bannerPaint = Paint().apply {
                color = Color.rgb(25, 118, 210) // Royal Blue
            }
            canvas.drawRect(0f, 0f, 595f, 50f, bannerPaint)

            val titlePaint = Paint().apply {
                color = Color.WHITE
                textSize = 16f
                isFakeBoldText = true
            }

            val subtitlePaint = Paint().apply {
                color = Color.rgb(227, 242, 253)
                textSize = 10f
            }

            val metaPaint = Paint().apply {
                color = Color.WHITE
                textSize = 9f
            }

            val textPaint = Paint().apply {
                color = Color.BLACK
                textSize = 10f
            }

            val linePaint = Paint().apply {
                color = Color.LTGRAY
                strokeWidth = 1f
            }

            // Header Banner Text
            canvas.drawText("ASHA EHR COMPANION", 20f, 22f, titlePaint)
            canvas.drawText("Healthcare Analytics & Executive Summary - $reportTitle", 20f, 38f, subtitlePaint)

            val timestamp = SimpleDateFormat("dd MMM yyyy, hh:mm a", Locale.US).format(Date())
            canvas.drawText("Worker ID: $workerId | $timestamp", 380f, 30f, metaPaint)

            var y = 70f

            // Body Content Lines
            for (line in contentLines) {
                if (y > 780f) break // Simple page limit fit
                if (line.startsWith("---")) {
                    canvas.drawLine(20f, y - 5, 575f, y - 5, linePaint)
                    y += 15f
                } else if (line.startsWith("SECTION:")) {
                    val secPaint = Paint().apply {
                        color = Color.rgb(13, 71, 161)
                        textSize = 12f
                        isFakeBoldText = true
                    }
                    canvas.drawText(line.removePrefix("SECTION:").trim(), 20f, y, secPaint)
                    y += 18f
                } else {
                    canvas.drawText(line, 20f, y, textPaint)
                    y += 16f
                }
            }

            // Footer
            canvas.drawLine(20f, 800f, 575f, 800f, linePaint)
            val footerPaint = Paint().apply {
                color = Color.GRAY
                textSize = 8.5f
            }
            canvas.drawText("ASHA EHR Companion • Confidential Public Health Mission Report", 20f, 815f, footerPaint)

            pdfDocument.finishPage(page)

            val fileName = "ASHA_Report_${System.currentTimeMillis()}.pdf"
            val file = File(context.getExternalFilesDir(null) ?: context.cacheDir, fileName)
            val fos = FileOutputStream(file)
            pdfDocument.writeTo(fos)
            fos.close()
            pdfDocument.close()
            file
        } catch (e: Exception) {
            e.printStackTrace()
            null
        }
    }

    fun openPdf(context: Context, file: File) {
        try {
            val uri = FileProvider.getUriForFile(context, "${context.packageName}.provider", file)
            val intent = Intent(Intent.ACTION_VIEW).apply {
                setDataAndType(uri, "application/pdf")
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    fun sharePdf(context: Context, file: File) {
        try {
            val uri = FileProvider.getUriForFile(context, "${context.packageName}.provider", file)
            val intent = Intent(Intent.ACTION_SEND).apply {
                type = "application/pdf"
                putExtra(Intent.EXTRA_STREAM, uri)
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            context.startActivity(Intent.createChooser(intent, "Share ASHA Report PDF"))
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    fun exportExcelCsv(context: Context, csvLines: List<String>): File? {
        return try {
            val fileName = "ASHA_Report_Export_${System.currentTimeMillis()}.csv"
            val file = File(context.getExternalFilesDir(null) ?: context.cacheDir, fileName)
            val writer = FileWriter(file)
            for (line in csvLines) {
                writer.append(line).append("\n")
            }
            writer.flush()
            writer.close()
            file
        } catch (e: Exception) {
            e.printStackTrace()
            null
        }
    }

    fun openExcelCsv(context: Context, file: File) {
        try {
            val uri = FileProvider.getUriForFile(context, "${context.packageName}.provider", file)
            val intent = Intent(Intent.ACTION_VIEW).apply {
                setDataAndType(uri, "text/csv")
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(Intent.createChooser(intent, "Open Report CSV/Excel"))
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    fun printPdf(context: Context, pdfFile: File) {
        try {
            val printManager = context.getSystemService(Context.PRINT_SERVICE) as? PrintManager
            val jobName = "ASHA_Report_Document"
            val printAdapter = object : android.print.PrintDocumentAdapter() {
                override fun onLayout(
                    oldAttributes: PrintAttributes?,
                    newAttributes: PrintAttributes?,
                    cancellationSignal: android.os.CancellationSignal?,
                    callback: LayoutResultCallback?,
                    extras: android.os.Bundle?
                ) {
                    if (cancellationSignal?.isCanceled == true) {
                        callback?.onLayoutCancelled()
                        return
                    }
                    val info = android.print.PrintDocumentInfo.Builder(jobName)
                        .setContentType(android.print.PrintDocumentInfo.CONTENT_TYPE_DOCUMENT)
                        .setPageCount(1)
                        .build()
                    callback?.onLayoutFinished(info, true)
                }

                override fun onWrite(
                    pages: Array<out android.print.PageRange>?,
                    destination: android.os.ParcelFileDescriptor?,
                    cancellationSignal: android.os.CancellationSignal?,
                    callback: WriteResultCallback?
                ) {
                    try {
                        val input = java.io.FileInputStream(pdfFile)
                        val output = FileOutputStream(destination?.fileDescriptor)
                        input.copyTo(output)
                        input.close()
                        output.close()
                        callback?.onWriteFinished(arrayOf(android.print.PageRange.ALL_PAGES))
                    } catch (e: Exception) {
                        callback?.onWriteFailed(e.message)
                    }
                }
            }
            printManager?.print(jobName, printAdapter, PrintAttributes.Builder().build())
        } catch (e: Exception) {
            e.printStackTrace()
            sharePdf(context, pdfFile)
        }
    }
}
