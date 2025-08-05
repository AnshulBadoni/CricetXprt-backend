import { Request, Response } from "express";
import FantasyTeam from "../Schemas/FantasyTeam";
import Match from "../Schemas/Match";
import Player from "../Schemas/Player";
import { resolveToken } from "../utils";
import { setResponse } from "../DTO";
import rateLimit from "express-rate-limit";

// Rate limiter for team creation - max 3 per minute
export const createTeamLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 3,
  message: setResponse(429, "Too many team creations from this IP, try again later", [])
});

/**
 * @route   POST /api/fantasy-teams
 * @desc    Create a new fantasy team
 * @access  Private
 */
export const createFantasyTeam = async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      res.status(401).send(setResponse(401, "Unauthorized: Token missing", []));
      return
    }
    const userId = resolveToken(token);
    if (!userId) {
      res.status(401).send(setResponse(401, "Unauthorized: Invalid token", []));
      return
    }
    const { teamName, teamLogo, teamPlayers, teamCaptain, matchId } = req.body;

    if (!teamName || !teamPlayers || teamPlayers.length < 11 || !teamCaptain || !matchId) {
      res.status(400).send(setResponse(400, "Invalid or missing fields. Required: teamName, teamPlayers[11], teamCaptain, matchId", []));
      return
    }

    const match = await Match.findById(matchId);
    if (!match) {
      res.status(404).send(setResponse(404, "Match not found", []));
      return
    }
    const existingTeam = await FantasyTeam.findOne({ matchId, createdBy: userId });
    if (existingTeam) {
      res.status(409).send(setResponse(409, "Team already exists for this match", []));
      return
    }

    const validPlayers = await Player.find({ _id: { $in: teamPlayers } });
    if (validPlayers.length !== teamPlayers.length) {
      res.status(400).send(setResponse(400, "One or more player IDs are invalid", []));
      return
    }

    if (!teamPlayers.includes(teamCaptain)) {
      res.status(400).send(setResponse(400, "Team captain must be one of the selected players", []));
      return
    }

    const fantasyTeam = await FantasyTeam.create({
      teamName,
      teamLogo,
      teamPlayers,
      teamCaptain,
      matchId,
      createdBy: userId,
    });

    res.status(201).send(setResponse(201, "Fantasy team created successfully", fantasyTeam));
  } catch (error) {
    console.error("Error creating fantasy team:", error);
    res.status(500).send(setResponse(500, "Internal Server Error", []));
    return
  }
};

/**
 * @route   GET /api/fantasy-teams?page=1&limit=10
 * @desc    Get all fantasy teams of the authenticated user (paginated)
 * @access  Private
 */
export const getUserFantasyTeams = async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      res.status(401).send(setResponse(401, "Unauthorized: Token missing", []));
      return
    }
    const userId = resolveToken(token);
    if (!userId) {
      res.status(401).send(setResponse(401, "Unauthorized: Invalid token", []));
      return
    }
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const total = await FantasyTeam.countDocuments({ createdBy: userId });
    const teams = await FantasyTeam.find({ createdBy: userId })
      .skip(skip)
      .limit(limit)
      .populate("teamPlayers")
      .populate("teamCaptain")
      .populate("matchId");

    res.status(200).send(setResponse(200, "Fantasy teams fetched successfully", {
      page,
      totalPages: Math.ceil(total / limit),
      totalTeams: total,
      teams
    }));
  } catch (error) {
    console.error("Error fetching fantasy teams:", error);
    res.status(500).send(setResponse(500, "Internal Server Error", []));
  }
};

/**
 * @route   GET /api/fantasy-teams/match/:matchId
 * @desc    Get a user's fantasy team for a specific match
 * @access  Private
 */
export const getUserTeamByMatch = async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      res.status(401).send(setResponse(401, "Unauthorized: Token missing", []));
      return
    }
    const userId = resolveToken(token);
    if (!userId) {
      res.status(401).send(setResponse(401, "Unauthorized: Invalid token", []));
      return
    }
    const { matchId } = req.params;

    const team = await FantasyTeam.findOne({ createdBy: userId, matchId })
      .populate("teamPlayers")
      .populate("teamCaptain")
      .populate("matchId");

    if (!team) {
      res.status(404).send(setResponse(404, "No fantasy team found for this match", []));
      return
    }
    res.status(200).send(setResponse(200, "Fantasy team fetched successfully", team));
  } catch (error) {
    console.error("Error fetching fantasy team by match:", error);
    res.status(500).send(setResponse(500, "Internal Server Error", []));
  }
};
