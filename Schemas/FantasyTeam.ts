import mongoose from "mongoose";

const fantasyTeamSchema = new mongoose.Schema({
  name: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  matchId: { type: mongoose.Schema.Types.ObjectId, ref: "Match", required: true },
  players: [{ type: mongoose.Schema.Types.ObjectId, ref: "Player" }],
  captain: { type: mongoose.Schema.Types.ObjectId, ref: "Player" },
  logo: String,
  points: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model("FantasyTeam", fantasyTeamSchema);
