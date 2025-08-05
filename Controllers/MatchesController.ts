import { Request, Response } from "express";
import { getOptions } from "../utils/externalApi";
import { fetchWithCache } from "../Services/cache";
import { setResponse } from "../DTO";
const BASE_URL = process.env.BASE_URL || 'https://free-cricbuzz-cricket-api.p.rapidapi.com';



// 🟠 Cache: 2 minutes
export const getLiveMatches = async (_req: Request, res: Response) => {
    const url = `${BASE_URL}/cricket-livescores`;
    await fetchWithCache("live_matches", url, res, 120);
};

// 🟠 Cache: 2 minutes
export const getScoreboard = async (req: Request, res: Response) => {
    const { matchId } = req.params;
    const url = `${BASE_URL}/cricket-match-scoreboard?matchid=${matchId}`;
    await fetchWithCache(`match_scoreboard:${matchId}`, url, res, 120);
};

// 🟢 Cache: 1 day
export const getUpcomingMatches = async (_req: Request, res: Response) => {
    console.log("Fetching upcoming matches...");
    const url = `${BASE_URL}/cricket-matches-upcoming`;
    await fetchWithCache("upcoming_matches", url, res, 86400);
};

// 🟢 Cache: 1 day
export const getRecentMatches = async (_req: Request, res: Response) => {
    const url = `${BASE_URL}/cricket-matches-recent`;
    await fetchWithCache("recent_matches", url, res, 86400);
};

// 🟢 Cache: 1 day
export const getMatchDetails = async (req: Request, res: Response) => {
    const { matchId } = req.params;
    const url = `${BASE_URL}/cricket-match-info?matchid=${matchId}`;
    await fetchWithCache(`match_details:${matchId}`, url, res, 86400);
};

export const getPlayers = async (req: Request, res: Response) => {
    const { teamId } = req.params;
    console.log(`Fetching players for team ID: ${teamId}`);
    if (!teamId) {
        res.send(setResponse(404, "Team ID is required", []));
        return;
    }
    const url = `${BASE_URL}/cricket-players?teamid=${teamId}`;
    await fetchWithCache(`match_players:${teamId}`, url, res, 86400);
}