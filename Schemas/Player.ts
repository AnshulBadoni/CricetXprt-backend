import mongoose from "mongoose";

const playerSchema = new mongoose.Schema({
    name: { type: String, required: true },
    team: String,
    position: String,
    points: { type: Number, default: 0 },
    stats: {
        runs: Number,
        wickets: Number,
        goals: Number,
        assists: Number,
    },
}, { timestamps: true });

export default mongoose.model("Player", playerSchema);
