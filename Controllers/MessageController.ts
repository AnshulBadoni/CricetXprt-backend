import { Request, Response } from "express";
import Message from "../Schemas/Message";

/**
 * @desc Get messages by conversation or project chat
 */
export const getMessages = async (req: Request, res: Response) => {
  try {
    const { projectId, senderId, receiverId } = req.query;

    if (projectId) {
      const messages = await Message.find({ projectId })
        .sort({ createdAt: 1 });
      res.status(200).json({ message: "Project messages", data: messages });
      return
    }

    if (senderId && receiverId) {
      const messages = await Message.find({
        $or: [
          { senderId, receiverId },
          { senderId: receiverId, receiverId: senderId }
        ]
      }).sort({ createdAt: 1 });

      res.status(200).json({ message: "DM messages", data: messages });
      return
    }

    res.status(400).json({ message: "Invalid query parameters" });
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({ message: "Internal Server Error", error });
  }
};
