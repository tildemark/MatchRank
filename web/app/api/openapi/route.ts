import { NextResponse } from 'next/server';

const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'MatchRank API',
    version: '1.1.0',
    description:
      'REST API for MatchRank — multi-sport per-variant Elo leaderboards, 1v1 & 2v2 doubles matches, tournaments, venues, rivals, and challenges.',
  },
  servers: [{ url: '/', description: 'Current host' }],
  components: {
    schemas: {
      GameType: {
        type: 'string',
        enum: ['CHESS', 'DARTS', 'BADMINTON', 'TENNIS', 'PICKLEBALL', 'BILLIARDS'],
      },
      MatchMode: {
        type: 'string',
        enum: ['RANKED', 'CASUAL'],
      },
    },
  },
  paths: {
    '/api/leaderboard': {
      get: {
        tags: ['Leaderboard'],
        summary: 'Get leaderboard ratings for a game, variant, and mode',
        parameters: [
          { name: 'game', in: 'query', schema: { $ref: '#/components/schemas/GameType' }, example: 'BILLIARDS' },
          {
            name: 'variant',
            in: 'query',
            schema: { type: 'string' },
            description: 'Variant code (e.g. 8_BALL, 9_BALL, SNOOKER, 501, CRICKET, SINGLES, DOUBLES, BLITZ)',
            example: '8_BALL',
          },
          { name: 'mode', in: 'query', schema: { $ref: '#/components/schemas/MatchMode' }, example: 'RANKED' },
        ],
        responses: { '200': { description: 'Leaderboard rankings' } },
      },
    },
    '/api/matches': {
      get: {
        tags: ['Matches'],
        summary: 'List recent matches',
        parameters: [
          { name: 'game', in: 'query', schema: { $ref: '#/components/schemas/GameType' } },
          { name: 'variant', in: 'query', schema: { type: 'string' } },
          { name: 'mode', in: 'query', schema: { $ref: '#/components/schemas/MatchMode' } },
        ],
        responses: { '200': { description: 'List of matches' } },
      },
      post: {
        tags: ['Matches'],
        summary: 'Record a 1v1 or 2v2 doubles match and update per-variant Elo',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['game', 'player1Id', 'player2Id'],
                properties: {
                  game: { $ref: '#/components/schemas/GameType' },
                  variant: { type: 'string', example: 'DOUBLES' },
                  mode: { $ref: '#/components/schemas/MatchMode', default: 'RANKED' },
                  player1Id: { type: 'string' },
                  player1PartnerId: { type: 'string', nullable: true },
                  player2Id: { type: 'string' },
                  player2PartnerId: { type: 'string', nullable: true },
                  winnerId: { type: 'string', nullable: true },
                  isDraw: { type: 'boolean', default: false },
                  scoreSummary: { type: 'string', example: '21-18, 21-15' },
                  courtId: { type: 'string', nullable: true },
                  tournamentId: { type: 'string', nullable: true },
                },
              },
            },
          },
        },
        responses: { '201': { description: 'Match created and Elo updated' } },
      },
    },
    '/api/tournaments': {
      get: {
        tags: ['Tournaments'],
        summary: 'List tournaments with venues, participants, and matches',
        responses: { '200': { description: 'List of tournaments' } },
      },
      post: {
        tags: ['Tournaments'],
        summary: 'Create a tournament',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'game', 'startDate'],
                properties: {
                  name: { type: 'string' },
                  game: { $ref: '#/components/schemas/GameType' },
                  variant: { type: 'string', example: '8_BALL' },
                  mode: { $ref: '#/components/schemas/MatchMode', default: 'RANKED' },
                  format: { type: 'string', enum: ['SINGLE_ELIMINATION', 'ROUND_ROBIN', 'SWISS'] },
                  maxPlayers: { type: 'integer', default: 16 },
                  startDate: { type: 'string', format: 'date-time' },
                  venueId: { type: 'string', nullable: true },
                },
              },
            },
          },
        },
        responses: { '201': { description: 'Tournament created' } },
      },
    },
    '/api/challenges': {
      get: {
        tags: ['Challenges'],
        summary: 'List player challenges',
        parameters: [{ name: 'userId', in: 'query', schema: { type: 'string' } }],
        responses: { '200': { description: 'List of challenges' } },
      },
      post: {
        tags: ['Challenges'],
        summary: 'Send a match challenge',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['challengerId', 'challengedId', 'game'],
                properties: {
                  challengerId: { type: 'string' },
                  challengedId: { type: 'string' },
                  game: { $ref: '#/components/schemas/GameType' },
                  variant: { type: 'string' },
                  mode: { $ref: '#/components/schemas/MatchMode', default: 'RANKED' },
                  venueId: { type: 'string', nullable: true },
                  proposedTime: { type: 'string', format: 'date-time', nullable: true },
                  message: { type: 'string', nullable: true },
                },
              },
            },
          },
        },
        responses: { '201': { description: 'Challenge created' } },
      },
      patch: {
        tags: ['Challenges'],
        summary: 'Update challenge status',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['id', 'status'],
                properties: {
                  id: { type: 'string' },
                  status: { type: 'string', enum: ['PENDING', 'ACCEPTED', 'DECLINED', 'COMPLETED'] },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'Challenge updated' } },
      },
    },
    '/api/rivals': {
      get: {
        tags: ['Rivals'],
        summary: 'Get head-to-head statistics between two players',
        parameters: [
          { name: 'player1Id', in: 'query', required: true, schema: { type: 'string' } },
          { name: 'player2Id', in: 'query', required: true, schema: { type: 'string' } },
        ],
        responses: { '200': { description: 'Head-to-head summary' } },
      },
    },
    '/api/venues': {
      get: {
        tags: ['Venues'],
        summary: 'List venues and courts/tables/boards',
        responses: { '200': { description: 'List of venues' } },
      },
      post: {
        tags: ['Venues'],
        summary: 'Create a venue',
        responses: { '201': { description: 'Venue created' } },
      },
    },
  },
};

export async function GET() {
  return NextResponse.json(openApiSpec);
}
