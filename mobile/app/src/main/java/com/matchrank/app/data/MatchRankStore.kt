package com.matchrank.app.data

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.matchrank.app.domain.EloEngine
import com.matchrank.app.model.*
import java.util.UUID

class MatchRankStore {
    val currentUserId = "p1"

    val players = mutableStateListOf(
        Player("p1", "Alex Rivera", "@arivera", "All-around club player — Chess & Pickleball"),
        Player("p2", "Maya Chen", "@mchen", "Badminton & Tennis regular"),
        Player("p3", "Liam Cruz", "@lcruz", "Darts 180 hunter & Chess tactician"),
        Player("p4", "Sofia Reyes", "@sreyes", "Pickleball & Badminton doubles specialist"),
        Player("p5", "Noah Patel", "@npatel", "Weekend tennis & casual darts")
    )

    val ratings = mutableStateListOf<PlayerRating>()
    val venues = mutableStateListOf<Venue>()
    val matches = mutableStateListOf<MatchRecord>()
    val tournaments = mutableStateListOf<Tournament>()
    val challenges = mutableStateListOf<Challenge>()

    var selectedGame by mutableStateOf(GameType.CHESS)
    var selectedVariant by mutableStateOf(GameType.CHESS.defaultVariant)
    var selectedMode by mutableStateOf(MatchMode.RANKED)

    init {
        seedData()
    }

    private fun seedData() {
        val baseElos = mapOf("p1" to 1340, "p2" to 1410, "p3" to 1295, "p4" to 1365, "p5" to 1210)
        for (game in GameType.entries) {
            for ((vIdx, variant) in game.variants.withIndex()) {
                for (mode in MatchMode.entries) {
                    players.forEachIndexed { idx, p ->
                        val offset = (game.ordinal * 17 + vIdx * 11 - idx * 12) + if (mode == MatchMode.CASUAL) -40 else 0
                        val elo = (baseElos[p.id] ?: 1200) + offset
                        ratings.add(
                            PlayerRating(
                                playerId = p.id,
                                game = game,
                                variant = variant.code,
                                mode = mode,
                                elo = elo,
                                peakElo = elo + 35,
                                wins = 6 + idx,
                                losses = 3 + (4 - idx),
                                draws = if (game == GameType.CHESS) 2 else 0,
                                currentStreak = if (idx % 2 == 0) 3 else 0,
                                maxStreak = 5
                            )
                        )
                    }
                }
            }
        }

        venues.addAll(
            listOf(
                Venue(
                    id = "v1",
                    name = "Metro Sports & Club Hub",
                    address = "120 Pioneer St, Mandaluyong, Metro Manila",
                    latitude = 14.5736,
                    longitude = 121.0558,
                    description = "Indoor badminton, pickleball courts, and chess lounge.",
                    courts = listOf(
                        Court("c1", "v1", "Court 1", GameType.BADMINTON, CourtStatus.OCCUPIED, "Maya vs Sofia"),
                        Court("c2", "v1", "Court 2", GameType.BADMINTON, CourtStatus.AVAILABLE),
                        Court("c3", "v1", "Pickleball Court A", GameType.PICKLEBALL, CourtStatus.AVAILABLE),
                        Court("c4", "v1", "Board 1", GameType.CHESS, CourtStatus.AVAILABLE),
                        Court("c5", "v1", "Oche 1", GameType.DARTS, CourtStatus.RESERVED, "Liam vs Noah")
                    )
                ),
                Venue(
                    id = "v2",
                    name = "Greenfield Tennis & Pickle Park",
                    address = "88 Sheridan Ave, Pasig",
                    latitude = 14.5794,
                    longitude = 121.0617,
                    description = "Outdoor hardcourts with night floodlights.",
                    courts = listOf(
                        Court("c6", "v2", "Center Tennis Court", GameType.TENNIS, CourtStatus.AVAILABLE),
                        Court("c7", "v2", "Pickleball Court B", GameType.PICKLEBALL, CourtStatus.AVAILABLE)
                    )
                )
            )
        )

        matches.addAll(
            listOf(
                MatchRecord("m1", GameType.CHESS, MatchMode.RANKED, "p1", "p3", "p1", false, "1 - 0", 16, "Board 1"),
                MatchRecord("m2", GameType.BADMINTON, MatchMode.RANKED, "p1", "p2", "p2", false, "21-18, 17-21, 21-15", 18, "Court 1"),
                MatchRecord("m3", GameType.PICKLEBALL, MatchMode.CASUAL, "p1", "p4", "p1", false, "11-8, 11-6", 8, "Pickleball Court A"),
                MatchRecord("m4", GameType.DARTS, MatchMode.RANKED, "p1", "p3", "p3", false, "501 (2-1 legs)", 15, "Oche 1"),
                MatchRecord("m5", GameType.TENNIS, MatchMode.RANKED, "p1", "p2", "p1", false, "6-4", 19, "Center Tennis Court")
            )
        )

        tournaments.add(
            Tournament(
                id = "t1",
                name = "Saturday Smash Open",
                game = GameType.BADMINTON,
                mode = MatchMode.RANKED,
                format = TournamentFormat.SINGLE_ELIMINATION,
                venueName = "Metro Sports & Club Hub",
                startDate = "Sat, 2:00 PM",
                participantIds = listOf("p1", "p2", "p3", "p4"),
                matches = listOf(
                    ScheduledMatch("tm1", 1, "p1", "p3", "2:00 PM", "c2", "Court 2"),
                    ScheduledMatch("tm2", 1, "p2", "p4", "2:00 PM", "c1", "Court 1")
                )
            )
        )

        challenges.addAll(
            listOf(
                Challenge("ch1", "p2", "p1", GameType.TENNIS, MatchMode.RANKED, "Greenfield Tennis & Pickle Park", "Tomorrow 6:00 PM", "Rematch for the #1 spot!"),
                Challenge("ch2", "p3", "p1", GameType.CHESS, MatchMode.CASUAL, "Metro Sports & Club Hub", "Tonight 8:00 PM", "Quick blitz games?")
            )
        )
    }

    fun playerById(id: String): Player = players.firstOrNull { it.id == id } ?: players.first()

    fun updateCurrentUserAvatar(uri: String) {
        val idx = players.indexOfFirst { it.id == currentUserId }
        if (idx != -1) {
            players[idx] = players[idx].copy(avatarUri = uri)
        }
    }

    fun leaderboardFor(
        game: GameType,
        mode: MatchMode,
        variant: String = game.defaultVariant.code
    ): List<Pair<Player, PlayerRating>> {
        return ratings
            .filter { it.game == game && it.variant == variant && it.mode == mode }
            .sortedByDescending { it.elo }
            .map { r -> playerById(r.playerId) to r }
    }

    fun recordMatch(
        game: GameType,
        mode: MatchMode,
        player1Id: String,
        player2Id: String,
        winnerSlot: Int, // 1, 2, or 0 for draw
        scoreSummary: String,
        courtName: String?,
        variant: String = game.defaultVariant.code,
        player1PartnerId: String? = null,
        player2PartnerId: String? = null
    ) {
        val r1Idx = ratings.indexOfFirst { it.playerId == player1Id && it.game == game && it.variant == variant && it.mode == mode }
        val r2Idx = ratings.indexOfFirst { it.playerId == player2Id && it.game == game && it.variant == variant && it.mode == mode }
        if (r1Idx == -1 || r2Idx == -1) return

        val isDoubles = player1PartnerId != null && player2PartnerId != null
        val r1pIdx = if (isDoubles) ratings.indexOfFirst { it.playerId == player1PartnerId && it.game == game && it.variant == variant && it.mode == mode } else -1
        val r2pIdx = if (isDoubles) ratings.indexOfFirst { it.playerId == player2PartnerId && it.game == game && it.variant == variant && it.mode == mode } else -1

        val r1 = ratings[r1Idx]
        val r2 = ratings[r2Idx]
        val team1Elo = if (r1pIdx != -1) (r1.elo + ratings[r1pIdx].elo) / 2 else r1.elo
        val team2Elo = if (r2pIdx != -1) (r2.elo + ratings[r2pIdx].elo) / 2 else r2.elo

        val outcome = when (winnerSlot) {
            1 -> 1.0
            0 -> 0.5
            else -> 0.0
        }
        val (d1, d2) = EloEngine.calculateDelta(team1Elo, team2Elo, outcome, mode)

        fun applyDelta(idx: Int, delta: Int, won: Boolean, lost: Boolean) {
            val cur = ratings[idx]
            ratings[idx] = cur.copy(
                elo = cur.elo + delta,
                peakElo = maxOf(cur.peakElo, cur.elo + delta),
                wins = cur.wins + if (won) 1 else 0,
                losses = cur.losses + if (lost) 1 else 0,
                draws = cur.draws + if (winnerSlot == 0) 1 else 0,
                currentStreak = if (won) cur.currentStreak + 1 else 0,
                maxStreak = if (won) maxOf(cur.maxStreak, cur.currentStreak + 1) else cur.maxStreak
            )
        }

        applyDelta(r1Idx, d1, winnerSlot == 1, winnerSlot == 2)
        applyDelta(r2Idx, d2, winnerSlot == 2, winnerSlot == 1)
        if (r1pIdx != -1) applyDelta(r1pIdx, d1, winnerSlot == 1, winnerSlot == 2)
        if (r2pIdx != -1) applyDelta(r2pIdx, d2, winnerSlot == 2, winnerSlot == 1)

        val winnerId = when (winnerSlot) {
            1 -> player1Id
            2 -> player2Id
            else -> null
        }
        matches.add(
            0,
            MatchRecord(
                id = UUID.randomUUID().toString(),
                game = game,
                mode = mode,
                player1Id = player1Id,
                player2Id = player2Id,
                winnerId = winnerId,
                isDraw = winnerSlot == 0,
                scoreSummary = scoreSummary,
                eloDelta = kotlin.math.abs(d1),
                courtName = courtName,
                variant = variant,
                player1PartnerId = if (isDoubles) player1PartnerId else null,
                player2PartnerId = if (isDoubles) player2PartnerId else null
            )
        )
    }

    fun rivalStatsFor(userId: String = currentUserId): List<RivalStats> {
        return players.filter { it.id != userId }.map { rival ->
            val h2h = matches.filter {
                (it.player1Id == userId && it.player2Id == rival.id) ||
                    (it.player1Id == rival.id && it.player2Id == userId)
            }
            val myWins = h2h.count { it.winnerId == userId }
            val rivalWins = h2h.count { it.winnerId == rival.id }
            val draws = h2h.count { it.isDraw }
            val netElo = h2h.sumOf {
                when (it.winnerId) {
                    userId -> it.eloDelta
                    rival.id -> -it.eloDelta
                    else -> 0
                }
            }
            RivalStats(rival, h2h.size, myWins, rivalWins, draws, netElo)
        }.sortedByDescending { it.totalMatches }
    }

    fun addVenue(name: String, address: String, lat: Double, lng: Double, courtCount: Int, game: GameType) {
        val venueId = UUID.randomUUID().toString()
        val courts = (1..courtCount).map { idx ->
            Court(
                id = UUID.randomUUID().toString(),
                venueId = venueId,
                name = "${game.stationLabel} $idx",
                game = game,
                status = CourtStatus.AVAILABLE
            )
        }
        venues.add(0, Venue(venueId, name, address, lat, lng, courts = courts))
    }

    fun autoAllocateCourts(tournamentId: String) {
        val tIdx = tournaments.indexOfFirst { it.id == tournamentId }
        if (tIdx == -1) return
        val t = tournaments[tIdx]
        val availableCourts = venues.flatMap { it.courts }
            .filter { it.game == t.game && it.status == CourtStatus.AVAILABLE }
            .toMutableList()

        val updatedMatches = t.matches.map { m ->
            if (m.courtId == null && availableCourts.isNotEmpty()) {
                val court = availableCourts.removeAt(0)
                m.copy(courtId = court.id, courtName = court.name)
            } else m
        }
        tournaments[tIdx] = t.copy(matches = updatedMatches)
    }

    fun sendChallenge(challengedId: String, game: GameType, mode: MatchMode, venueName: String, time: String, msg: String) {
        challenges.add(
            0,
            Challenge(
                id = UUID.randomUUID().toString(),
                challengerId = currentUserId,
                challengedId = challengedId,
                game = game,
                mode = mode,
                venueName = venueName,
                proposedTime = time,
                message = msg
            )
        )
    }

    fun updateChallengeStatus(challengeId: String, status: ChallengeStatus) {
        val idx = challenges.indexOfFirst { it.id == challengeId }
        if (idx != -1) {
            challenges[idx] = challenges[idx].copy(status = status)
        }
    }
}
