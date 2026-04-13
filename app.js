const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv").config();
const path = require("path");
// const session = require('express-session');
const ejs = require("ejs");
const app = express();
const http = require("http").Server(app);
const io = require('socket.io')(http);
const userModel = require("./models/userModel");
const Message = require("./models/messageModel");


app.set("view engine", "ejs");
// app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));

mongoose.connect("mongodb://localhost:27017/dynamic-chatapp");
const userRouter = require("./routes/userRoute");

app.use("/", userRouter);
io.on("connection", (socket) => {
 // ✅ join

  socket.on("join", async (data) => {
    const userId = data.userId;

    if (!userId) {
      return;
    }

    socket.userId = userId;

    // ✅ correct usage
    await userModel.findByIdAndUpdate(userId, {
      $set: { is_online: "1" }
    });

    socket.join(userId);
    socket.broadcast.emit("userStatus", {
      userId,
      isOnline: true
    });
  });
   
  // ✅ leave

  socket.on("disconnect", async () => {
    const userId = socket.userId; // ✅ get from socket

    if (!userId) {
      return;
    }

    await userModel.findByIdAndUpdate(userId, {
      $set: { is_online: "0" }
    });

    socket.broadcast.emit("userStatus", {
      userId,
      isOnline: false
    });

  });

 // ✅ receive message

  socket.on("sendMessage", async (data) => {
    const { senderId, receiverId, text } = data;

    // ✅ Save to DB
    const newMessage = new Message({
      senderId,
      receiverId,
      text
    });

    await newMessage.save();

    // ✅ Send to receiver
    io.to(receiverId).emit("receiveMessage", {
      senderId,
      text
    });
  });
});





http.listen(8080, () => {
  console.log("Server is running on port 8080");
});
