package com.matchrank.app.ui.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.matchrank.app.data.MatchRankStore
import com.matchrank.app.model.GameType

@Composable
fun VenuesScreen(store: MatchRankStore) {
    val context = LocalContext.current
    var showAddDialog by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text("Venues & Courts", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
            Button(onClick = { showAddDialog = true }) { Text("+ Add Venue") }
        }

        Spacer(Modifier.height(12.dp))

        LazyColumn(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            items(store.venues) { venue ->
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(venue.name, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                        Text(venue.address, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Text(
                            text = "Map Pin: ${"%.4f".format(venue.latitude)}, ${"%.4f".format(venue.longitude)}",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.primary
                        )

                        venue.courts.forEach { court ->
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text("${court.game.emoji} ${court.name} (${court.game.displayName})", style = MaterialTheme.typography.bodyMedium)
                                Text(
                                    text = court.status.label,
                                    style = MaterialTheme.typography.labelMedium,
                                    color = if (court.status.name == "AVAILABLE") MaterialTheme.colorScheme.secondary else MaterialTheme.colorScheme.tertiary
                                )
                            }
                        }

                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            OutlinedButton(
                                modifier = Modifier.weight(1f),
                                onClick = {
                                    val uri = Uri.parse("geo:${venue.latitude},${venue.longitude}?q=${Uri.encode(venue.name)}")
                                    val mapIntent = Intent(Intent.ACTION_VIEW, uri)
                                    context.startActivity(Intent.createChooser(mapIntent, "Open Venue on Map"))
                                }
                            ) {
                                Text("Open Map Pin")
                            }
                            Button(
                                modifier = Modifier.weight(1f),
                                onClick = {
                                    val mapsLink = "https://maps.google.com/?q=${venue.latitude},${venue.longitude}"
                                    val shareText = "Join us at ${venue.name}!\nAddress: ${venue.address}\nCourts: ${venue.courts.size}\nMap: $mapsLink\n#MatchRank"
                                    val sendIntent = Intent(Intent.ACTION_SEND).apply {
                                        type = "text/plain"
                                        putExtra(Intent.EXTRA_SUBJECT, "MatchRank Venue: ${venue.name}")
                                        putExtra(Intent.EXTRA_TEXT, shareText)
                                    }
                                    context.startActivity(Intent.createChooser(sendIntent, "Share Venue Location"))
                                }
                            ) {
                                Text("Share Location")
                            }
                        }
                    }
                }
            }
        }
    }

    if (showAddDialog) {
        var name by remember { mutableStateOf("") }
        var address by remember { mutableStateOf("") }
        var lat by remember { mutableStateOf("14.5764") }
        var lng by remember { mutableStateOf("121.0583") }
        var courtCount by remember { mutableStateOf("2") }
        var game by remember { mutableStateOf(GameType.PICKLEBALL) }

        AlertDialog(
            onDismissRequest = { showAddDialog = false },
            title = { Text("Add Venue & Courts") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text("Venue Name") })
                    OutlinedTextField(value = address, onValueChange = { address = it }, label = { Text("Address") })
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(modifier = Modifier.weight(1f), value = lat, onValueChange = { lat = it }, label = { Text("Lat") })
                        OutlinedTextField(modifier = Modifier.weight(1f), value = lng, onValueChange = { lng = it }, label = { Text("Lng") })
                    }
                    OutlinedTextField(value = courtCount, onValueChange = { courtCount = it }, label = { Text("Number of Courts/Tables") })
                }
            },
            confirmButton = {
                Button(onClick = {
                    if (name.isNotBlank() && address.isNotBlank()) {
                        store.addVenue(
                            name = name.trim(),
                            address = address.trim(),
                            lat = lat.toDoubleOrNull() ?: 14.5764,
                            lng = lng.toDoubleOrNull() ?: 121.0583,
                            courtCount = (courtCount.toIntOrNull() ?: 2).coerceIn(1, 20),
                            game = game
                        )
                        showAddDialog = false
                    }
                }) { Text("Save Venue") }
            },
            dismissButton = {
                TextButton(onClick = { showAddDialog = false }) { Text("Cancel") }
            }
        )
    }
}
