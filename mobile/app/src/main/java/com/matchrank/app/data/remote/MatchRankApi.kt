package com.matchrank.app.data.remote

import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.PATCH
import retrofit2.http.POST
import retrofit2.http.Query

interface MatchRankApi {
    @GET("leaderboard")
    suspend fun getLeaderboard(
        @Query("game") game: String,
        @Query("variant") variant: String,
        @Query("mode") mode: String
    ): Map<String, Any>

    @POST("matches")
    suspend fun submitMatch(@Body payload: Map<String, Any?>): Map<String, Any>

    @GET("tournaments")
    suspend fun getTournaments(): Map<String, Any>

    @GET("venues")
    suspend fun getVenues(): Map<String, Any>

    @POST("venues")
    suspend fun createVenue(@Body payload: Map<String, Any?>): Map<String, Any>

    @GET("challenges")
    suspend fun getChallenges(@Query("userId") userId: String? = null): Map<String, Any>

    @POST("challenges")
    suspend fun sendChallenge(@Body payload: Map<String, Any?>): Map<String, Any>

    @PATCH("challenges")
    suspend fun updateChallenge(@Body payload: Map<String, Any?>): Map<String, Any>
}
