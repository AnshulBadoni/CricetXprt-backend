import mongoose from "mongoose";

const matchSchema = new mongoose.Schema({
    matchType: { type: String, enum: ["cricket", "football", "basketball"], required: true },
    teamA: String,
    teamB: String,
    startTime: Date,
    status: { type: String, enum: ["upcoming", "live", "completed"], default: "upcoming" },
    result: String,
}, { timestamps: true });

export default mongoose.model("Match", matchSchema);
