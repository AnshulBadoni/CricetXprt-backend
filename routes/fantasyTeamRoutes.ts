import { Router } from "express";
import {
    createFantasyTeam,
    getUserFantasyTeams,
    getUserTeamByMatch,
    createTeamLimiter,
} from "../Controllers/TeamController";

const router = Router();

// POST /api/fantasy-teams - Create new fantasy team (rate limited)
router.post("/", createTeamLimiter, createFantasyTeam);

// GET /api/fantasy-teams - Paginated list of user’s fantasy teams
router.get("/", getUserFantasyTeams);

// GET /api/fantasy-teams/match/:matchId - Get fantasy team for specific match
router.get("/match/:matchId", getUserTeamByMatch);

export default router;
