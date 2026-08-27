package com.example.ashaehrcompanion.util

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Matrix
import android.net.Uri
import android.media.ExifInterface
import android.util.Base64
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.FileOutputStream
import java.io.InputStream
import kotlin.math.min

object ImageUtils {

    /**
     * Crops the bitmap to a square and resizes it to a max resolution (e.g. 1024x1024).
     */
    fun cropAndScaleBitmap(srcBitmap: Bitmap, targetSize: Int = 1024): Bitmap {
        val width = srcBitmap.width
        val height = srcBitmap.height
        val size = min(width, height)
        val x = (width - size) / 2
        val y = (height - size) / 2

        val cropped = Bitmap.createBitmap(srcBitmap, x, y, size, size)

        return if (size > targetSize) {
            Bitmap.createScaledBitmap(cropped, targetSize, targetSize, true)
        } else {
            cropped
        }
    }

    /**
     * Converts a Uri to a Bitmap, applying EXIF rotation if available.
     */
    fun uriToBitmap(context: Context, uri: Uri): Bitmap? {
        return try {
            val inputStream: InputStream? = context.contentResolver.openInputStream(uri)
            val bitmap = BitmapFactory.decodeStream(inputStream)
            inputStream?.close()

            if (bitmap != null) {
                val exifStream = context.contentResolver.openInputStream(uri)
                val orientation = if (exifStream != null) {
                    val exif = ExifInterface(exifStream)
                    val ori = exif.getAttributeInt(
                        ExifInterface.TAG_ORIENTATION,
                        ExifInterface.ORIENTATION_UNDEFINED
                    )
                    exifStream.close()
                    ori
                } else {
                    ExifInterface.ORIENTATION_UNDEFINED
                }

                rotateBitmapIfNeeded(bitmap, orientation)
            } else {
                null
            }
        } catch (e: Exception) {
            e.printStackTrace()
            null
        }
    }

    private fun rotateBitmapIfNeeded(bitmap: Bitmap, orientation: Int): Bitmap {
        val matrix = Matrix()
        when (orientation) {
            ExifInterface.ORIENTATION_ROTATE_90 -> matrix.postRotate(90f)
            ExifInterface.ORIENTATION_ROTATE_180 -> matrix.postRotate(180f)
            ExifInterface.ORIENTATION_ROTATE_270 -> matrix.postRotate(270f)
            else -> return bitmap
        }
        return try {
            val rotated = Bitmap.createBitmap(bitmap, 0, 0, bitmap.width, bitmap.height, matrix, true)
            if (rotated != bitmap) bitmap.recycle()
            rotated
        } catch (e: Exception) {
            bitmap
        }
    }

    /**
     * Saves a bitmap to internal app storage under files/profile_photos/
     */
    fun saveBitmapToInternalStorage(context: Context, bitmap: Bitmap, workerId: String): File {
        val photosDir = File(context.filesDir, "profile_photos")
        if (!photosDir.exists()) {
            photosDir.mkdirs()
        }

        val sanitizedId = workerId.replace(Regex("[^a-zA-Z0-9_-]"), "_")
        val file = File(photosDir, "profile_$sanitizedId.jpg")

        val outputStream = FileOutputStream(file)
        bitmap.compress(Bitmap.CompressFormat.JPEG, 85, outputStream)
        outputStream.flush()
        outputStream.close()

        return file
    }

    /**
     * Encodes a bitmap to a JPEG Base64 data string (data:image/jpeg;base64,...)
     */
    fun bitmapToBase64(bitmap: Bitmap, quality: Int = 85): String {
        val outputStream = ByteArrayOutputStream()
        bitmap.compress(Bitmap.CompressFormat.JPEG, quality, outputStream)
        val byteArray = outputStream.toByteArray()
        val base64Str = Base64.encodeToString(byteArray, Base64.NO_WRAP)
        return "data:image/jpeg;base64,$base64Str"
    }

    /**
     * Encodes a File directly to a Base64 data string
     */
    fun fileToBase64(file: File): String? {
        return try {
            val bytes = file.readBytes()
            val base64Str = Base64.encodeToString(bytes, Base64.NO_WRAP)
            "data:image/jpeg;base64,$base64Str"
        } catch (e: Exception) {
            null
        }
    }
}
