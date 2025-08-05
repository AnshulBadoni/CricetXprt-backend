import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema({
    initiatorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    receiverId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    lastMessage: String,
    lastMessageAt: Date,
}, { timestamps: true });

export default mongoose.model("Conversation", conversationSchema);
