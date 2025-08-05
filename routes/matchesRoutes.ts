import { Router } from "express";
import {
  getLiveMatches,
  getUpcomingMatches,
  getRecentMatches,
  getMatchDetails,
  getScoreboard,
  getPlayers,
} from "../Controllers/MatchesController";

const router = Router();

router.get("/live", getLiveMatches);
router.get("/upcoming", getUpcomingMatches);
router.get("/players/:teamId", getPlayers);
router.get("/recent", getRecentMatches);
router.get("/:matchId/details", getMatchDetails);
router.get("/:matchId/scoreboard", getScoreboard);

export default router;
