package com.matchrank.app.model

data class GameVariant(
    val code: String,
    val label: String,
    val isDoubles: Boolean = false
)

enum class GameType(
    val displayName: String,
    val emoji: String,
    val stationLabel: String, // e.g. Board, Oche, Court, Table
    val variants: List<GameVariant>
) {
    CHESS(
        "Chess", "♟️", "Board",
        listOf(GameVariant("BLITZ", "Blitz"), GameVariant("RAPID", "Rapid"), GameVariant("CLASSICAL", "Classical"))
    ),
    DARTS(
        "Darts", "🎯", "Oche",
        listOf(GameVariant("501", "501"), GameVariant("301", "301"), GameVariant("CRICKET", "Cricket"))
    ),
    BADMINTON(
        "Badminton", "🏸", "Court",
        listOf(GameVariant("SINGLES", "Singles"), GameVariant("DOUBLES", "Doubles", isDoubles = true))
    ),
    TENNIS(
        "Tennis", "🎾", "Court",
        listOf(GameVariant("SINGLES", "Singles"), GameVariant("DOUBLES", "Doubles", isDoubles = true))
    ),
    PICKLEBALL(
        "Pickleball", "🏓", "Court",
        listOf(GameVariant("SINGLES", "Singles"), GameVariant("DOUBLES", "Doubles", isDoubles = true))
    ),
    BILLIARDS(
        "Billiards", "🎱", "Table",
        listOf(GameVariant("8_BALL", "8-Ball"), GameVariant("9_BALL", "9-Ball"), GameVariant("SNOOKER", "Snooker"))
    );

    val defaultVariant: GameVariant get() = variants.first()
}

enum class MatchMode(val label: String) {
    RANKED("Ranked"),
    CASUAL("Casual")
}

enum class TournamentFormat(val label: String) {
    SINGLE_ELIMINATION("Single Elimination"),
    ROUND_ROBIN("Round Robin"),
    SWISS("Swiss")
}

enum class CourtStatus(val label: String) {
    AVAILABLE("Available"),
    OCCUPIED("Occupied"),
    RESERVED("Reserved")
}

enum class ChallengeStatus(val label: String) {
    PENDING("Pending"),
    ACCEPTED("Accepted"),
    DECLINED("Declined"),
    COMPLETED("Completed")
}

data class Player(
    val id: String,
    val name: String,
    val username: String,
    val bio: String = "",
    val qrCode: String = "MR-${id.take(6).uppercase()}",
    val pin: String = "1234",
    val avatarUri: String? = null
)

data class PlayerRating(
    val playerId: String,
    val game: GameType,
    val variant: String = game.defaultVariant.code,
    val mode: MatchMode,
    val elo: Int = 1200,
    val peakElo: Int = 1200,
    val wins: Int = 0,
    val losses: Int = 0,
    val draws: Int = 0,
    val currentStreak: Int = 0,
    val maxStreak: Int = 0
) {
    val gamesPlayed: Int get() = wins + losses + draws
    val winRate: Int get() = if (gamesPlayed == 0) 0 else (wins * 100) / gamesPlayed
}

data class Venue(
    val id: String,
    val name: String,
    val address: String,
    val latitude: Double,
    val longitude: Double,
    val description: String = "",
    val courts: List<Court> = emptyList()
)

data class Court(
    val id: String,
    val venueId: String,
    val name: String,
    val game: GameType,
    val status: CourtStatus = CourtStatus.AVAILABLE,
    val assignedMatchLabel: String? = null
)

data class MatchRecord(
    val id: String,
    val game: GameType,
    val mode: MatchMode,
    val player1Id: String,
    val player2Id: String,
    val winnerId: String?,
    val isDraw: Boolean = false,
    val scoreSummary: String,
    val eloDelta: Int,
    val courtName: String? = null,
    val scheduledTime: String? = null,
    val timestamp: Long = System.currentTimeMillis(),
    val variant: String = game.defaultVariant.code,
    val player1PartnerId: String? = null,
    val player2PartnerId: String? = null
)

data class Tournament(
    val id: String,
    val name: String,
    val game: GameType,
    val mode: MatchMode,
    val format: TournamentFormat,
    val venueName: String,
    val startDate: String,
    val participantIds: List<String>,
    val matches: List<ScheduledMatch>,
    val variant: String = game.defaultVariant.code
)

data class ScheduledMatch(
    val id: String,
    val round: Int,
    val player1Id: String,
    val player2Id: String,
    val timeSlot: String,
    val courtId: String? = null,
    val courtName: String? = null,
    val winnerId: String? = null,
    val scoreSummary: String? = null
)

data class Challenge(
    val id: String,
    val challengerId: String,
    val challengedId: String,
    val game: GameType,
    val mode: MatchMode,
    val venueName: String,
    val proposedTime: String,
    val message: String,
    val status: ChallengeStatus = ChallengeStatus.PENDING,
    val variant: String = game.defaultVariant.code
)

data class RivalStats(
    val rival: Player,
    val totalMatches: Int,
    val myWins: Int,
    val rivalWins: Int,
    val draws: Int,
    val netEloExchanged: Int
)
