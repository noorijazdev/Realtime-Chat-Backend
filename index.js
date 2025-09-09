import express from "express";
import http from "http";
import { Server as SocketServer } from "socket.io";

const app = express();
const httpServer = http.createServer(app);

const io = new SocketServer(httpServer, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Basic route
app.get("/", (req, res) => {
  res.send("<h2>Welcome! Realtime Chat Backend Running...</h2>");
});

// Socket.io logic
io.on("connection", (client) => {
  console.log(`🔗 User Connected: ${client.id}`);

  // room join
  client.on("enterRoom", (room) => {
    client.join(room);
    console.log(`📌 User ${client.id} entered room: ${room}`);
  });

  // room leave
  client.on("exitRoom", (room) => {
    client.leave(room);
    console.log(`🚪 User ${client.id} left room: ${room}`);
  });

  // send message
  client.on("chatMsg", (payload) => {
    console.log("📨 Incoming:", payload);
    client.to(payload.room).emit("newMsg", payload);
  });

  // disconnect
  client.on("disconnect", () => {
    console.log(`❌ User Disconnected: ${client.id}`);
  });
});

// Server listener
httpServer.listen(5050, () => {
  console.log("✅ Chat server live at http://localhost:5050");
});
