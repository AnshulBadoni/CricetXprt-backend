import mongoose, { Schema } from "mongoose";

export const PostSchema = new Schema({
    content: String,
    mediaUrl: String,
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model('Post', PostSchema);
