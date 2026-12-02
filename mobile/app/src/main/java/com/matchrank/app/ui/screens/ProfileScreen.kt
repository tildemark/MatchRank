package com.matchrank.app.ui.screens

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.matchrank.app.data.MatchRankStore
import com.matchrank.app.model.GameType
import com.matchrank.app.model.MatchMode
import com.matchrank.app.ui.components.AvatarCropDialog
import com.matchrank.app.ui.components.PlayerAvatar
import java.io.File
import java.io.FileOutputStream

@Composable
fun ProfileScreen(store: MatchRankStore) {
    val context = LocalContext.current
    val me = store.playerById(store.currentUserId)
    val myRankedRatings = store.ratings.filter { it.playerId == me.id && it.mode == MatchMode.RANKED }

    var pendingCropBitmap by remember { mutableStateOf<Bitmap?>(null) }

    val galleryPicker = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uri: Uri? ->
        if (uri != null) {
            runCatching {
                context.contentResolver.openInputStream(uri)?.use { stream ->
                    BitmapFactory.decodeStream(stream)
                }
            }.getOrNull()?.let { bmp ->
                pendingCropBitmap = bmp
            }
        }
    }

    val cameraLauncher = rememberLauncherForActivityResult(ActivityResultContracts.TakePicturePreview()) { bmp: Bitmap? ->
        if (bmp != null) {
            pendingCropBitmap = bmp
        }
    }

    pendingCropBitmap?.let { src ->
        AvatarCropDialog(
            sourceBitmap = src,
            onDismiss = { pendingCropBitmap = null },
            onCropped = { cropped ->
                val outFile = File(context.filesDir, "avatar_${me.id}_${System.currentTimeMillis()}.jpg")
                FileOutputStream(outFile).use { fos ->
                    cropped.compress(Bitmap.CompressFormat.JPEG, 90, fos)
                }
                store.updateCurrentUserAvatar(outFile.absolutePath)
                pendingCropBitmap = null
            }
        )
    }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(14.dp)
                    ) {
                        PlayerAvatar(
                            player = me,
                            size = 64.dp,
                            modifier = Modifier.clickable { galleryPicker.launch("image/*") }
                        )
                        Column(modifier = Modifier.weight(1f)) {
                            Text(me.name, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                            Text(me.username, color = MaterialTheme.colorScheme.primary)
                        }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(
                            onClick = { galleryPicker.launch("image/*") },
                            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp)
                        ) {
                            Text("Gallery")
                        }
                        OutlinedButton(
                            onClick = { cameraLauncher.launch(null) },
                            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp)
                        ) {
                            Text("Camera")
                        }
                    }
                    if (me.bio.isNotBlank()) Text(me.bio, style = MaterialTheme.typography.bodyMedium)
                    HorizontalDivider(modifier = Modifier.padding(vertical = 6.dp))
                    Text("Digital Handshake QR: ${me.qrCode}  •  PIN: ****", style = MaterialTheme.typography.labelMedium)
                }
            }
        }

        item {
            Text("Ranked Ratings by Game", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
        }

        items(GameType.entries) { game ->
            val r = myRankedRatings.firstOrNull { it.game == game }
            Card(
                modifier = Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column {
                        Text("${game.emoji} ${game.displayName}", fontWeight = FontWeight.Bold)
                        Text(
                            text = "${r?.wins ?: 0}W - ${r?.losses ?: 0}L • Peak ${r?.peakElo ?: 1200} • Best Streak ${r?.maxStreak ?: 0}",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Text(
                        text = "${r?.elo ?: 1200}",
                        style = MaterialTheme.typography.titleLarge,
                        fontWeight = FontWeight.ExtraBold,
                        color = MaterialTheme.colorScheme.secondary
                    )
                }
            }
        }
    }
}
