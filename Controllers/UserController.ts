import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { setResponse } from "../DTO";
import { resolveToken } from "../utils";
import User from "../Schemas/User";
import { ObjectId } from "mongoose";
import Conversation from "../Schemas/Conversation";
// import Conversation from "../Schemas/Conversation";

export const signUp = async (req: Request, res: Response) => {
  try {
    const { username, email, avatar = "", password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(409).send(setResponse(409, "User already exists", []));
      return
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ username, email, avatar, password: hashedPassword });
    const user = await newUser.save();

    const token = jwt.sign(
      { id: user._id },
      process.env.secretKey || "defaultSecretKey",
      { expiresIn: "1d" }
    );

    res.cookie("jwt", token, {
      maxAge: 1 * 24 * 60 * 60 * 1000,
      httpOnly: true,
    });
    res.status(201).send(user);
  } catch (error) {
    res.status(500).send("Error creating user: " + error);
  }
};

export const signIn = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      res.status(404).send(setResponse(404, "User not found", []));
      return
    }

    const isSame = bcrypt.compare(password, user.password);

    if (!isSame) {
      res.status(401).send(setResponse(401, "Invalid Email or Password", []));
      return
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.secretKey || "defaultSecretKey",
      { expiresIn: "1d" }
    );

    res.cookie("jwt", token, {
      maxAge: 1 * 24 * 60 * 60 * 1000,
      httpOnly: true,
    });

    const response = { ...user.toObject(), password: undefined, token };
    res.status(200).send(setResponse(200, "Login Success", response));
  } catch (error) {
    res.status(500).send(setResponse(500, "Login Server Error", error));
  }
};

export const getUser = async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      res.status(401).send(setResponse(401, "Unauthorized", []));
      return
    }
    const userId = resolveToken(token);
    if (!userId) {
      res.status(401).send(setResponse(401, "Unauthorized", {}));
      return
    }
    const { username } = req.params;
    if (!username) {
      res.status(400).send(setResponse(400, "No username provided", {}));
      return
    }
    const user = await User.findOne({ username: username.toLowerCase() });
    if (user) {
      res.status(200).send(setResponse(200, "User found", user));
    } else {
      res.status(404).send(setResponse(404, "User not found", {}));
    }
  } catch (error) {
    res.status(500).send(setResponse(500, "Error fetching user", error));
  }
};

export const getUsers = async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      res.status(401).send(setResponse(401, "Unauthorized", []));
      return
    }
    const userId = resolveToken(token);
    if (!userId) {
      res.status(401).send(setResponse(401, "Unauthorized", []));
      return
    }
    const currentUser = await User.findById(userId);
    if (!currentUser) {
      res.status(404).send(setResponse(404, "Your record is not found", []));
      return
    }
    const users = await User.find();
    res.status(200).send(users);
  } catch (error) {
    res.status(500).send("Error fetching users");
  }
};

export const getUserImage = async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      res.status(401).send(setResponse(401, "Unauthorized", []));
      return
    }
    const userId = resolveToken(token);
    const user = await User.findById(userId);

    if (user) {
      res.status(200).send(setResponse(200, "User found", user.avatar));
    } else {
      res.status(404).send(setResponse(404, "User not found", []));
    }
  } catch (error) {
    res.status(500).send(setResponse(500, "Error fetching user", []));
  }
};

export const deleteAllUsers = async (req: Request, res: Response) => {
  try {
    const users = await User.deleteMany();
    res.status(200).send(users);
  } catch (error) {
    res.status(500).send("Error deleting users");
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndDelete(id);

    if (user) {
      res.status(200).send(user);
    } else {
      res.status(404).send("User not found");
    }
  } catch (error) {
    res.status(500).send("Error deleting user");
  }
};

export const getFriends = async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      res.status(401).send("Unauthorized");
      return
    }
    const userId = resolveToken(token);
    if (!userId) {
      res.status(401).send("Invalid token");
      return
    }

    const conversations = await Conversation.find({
      $or: [{ initiatorId: userId }, { receiverId: userId }]
    }).lean(); // Makes each `conv` a plain object

    const friendIds = conversations.map((conv) =>
      conv.initiatorId.toString() === userId.toString()
        ? conv.receiverId.toString()
        : conv.initiatorId.toString()
    );

    const uniqueFriendIds = Array.from(new Set(friendIds.map((id: string | number | ObjectId) => id.toString())));

    if (uniqueFriendIds.length === 0) {
      res.status(200).send(setResponse(200, "You currently have no friends", []));
      return
    }

    const users = await User.find({
      _id: { $in: uniqueFriendIds },
    }).select("id username email avatar");

    res.status(200).send(setResponse(200, "Friends found", users));
  } catch (error) {
    console.error("Error fetching chat users:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching user chats",
    });
  }
};