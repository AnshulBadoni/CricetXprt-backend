import dotenv from "dotenv";
dotenv.config();


import express, { Express, Request, Response } from "express";
import { createServer } from "http";
import cookieParser from "cookie-parser";
import cors from "cors";

// routes
import userRoutes from "./Routes/userRoutes";
import fantatasyTeamRoutes from "./routes/fantasyTeamRoutes";
import { initializeSocket } from "./Services/socket";
import messageRoute from "./routes/messageRoute";
import matchesRoutes from "./routes/matchesRoutes";

const app: Express = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const httpServer = createServer(app);

// Initialize Socket.IO
initializeSocket(httpServer);

// Routes
app.use("/auth", userRoutes);

app.use("/messages", messageRoute)

app.use("/matches", matchesRoutes);

app.use("/fantasy-teams", fantatasyTeamRoutes);

app.get("/", (req: Request, res: Response) => {
  res.sendFile(__dirname + "/index.html");
});

app.get("/allrooms", (req: Request, res: Response) => {
  res.send({});
});

// Start the server
const PORT = process.env.PORT || 5000;
httpServer.listen({ port: PORT, host: "0.0.0.0" }, () => {
  console.log(`Server is running on port ${PORT}`);
});

process.on('SIGTERM', () => {
  console.log('SIGTERM received. Closing HTTP server...');
  httpServer.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGTERM received. Closing HTTP server...');
  httpServer.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
})
