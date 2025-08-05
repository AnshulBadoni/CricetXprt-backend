import mongoose from "mongoose";

const betSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    matchId: { type: mongoose.Schema.Types.ObjectId, ref: "Match", required: true },
    fantasyTeamId: { type: mongoose.Schema.Types.ObjectId, ref: "FantasyTeam", required: true },
    amount: { type: Number, required: true },
    outcome: { type: String, enum: ["pending", "won", "lost"], default: "pending" },
    winnings: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model("Bet", betSchema);
