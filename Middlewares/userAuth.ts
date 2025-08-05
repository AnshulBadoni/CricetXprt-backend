import { Request, Response, NextFunction } from "express";
import User from "../Schemas/User";

export const saveUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { username, email } = req.body;

        const existingUser = await User.findOne({
            $or: [{ username }, { email }],
        });

        if (existingUser) {
            if (existingUser.username === username) {
                res.status(409).send("Username already exists");
                return
            }
            if (existingUser.email === email) {
                res.status(409).send("Email already exists");
                return
            }
        }

        next();
    } catch (error) {
        res.status(500).send("Error checking existing user: " + error);
    }
};
