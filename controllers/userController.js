const User = require("../models/userModel");
const bcrypt = require("bcrypt");
const Message = require("../models/messageModel");

const registerLoad = async (req, res) => {
  try {
    res.render("register");
  } catch (error) {
    console.log(error);
  }
};
const register = async (req, res) => {
  try {
    const passwordHash = await bcrypt.hash(req.body.password, 10);
    const user = new User({
      name: req.body.name,
      email: req.body.email,
      image: "images/" + req.file.filename,
      password: passwordHash,
    });
    await user.save();
    res.render("register", { message: "Registered Successfully" });
  } catch (error) {
    console.log(error);
  }
};

const loginLoad = async (req, res) => {
  try {
    res.render("login");
  } catch (error) {
    console.log(error.message);
  }
};


const login = async (req, res) => {
  try {
    const email = req.body.email;
    const password = req.body.password;

    const user = await User.findOne({ email });

    if (user) {
      const result = await bcrypt.compare(password, user.password);

      if (result) {
        req.session.user = user;
        return res.redirect("/dashboard");
      } else {
        return res.render("login", { error: "Invalid Password" });
      }
    } else {
      return res.render("login", { error: "User not found" });
    }
  } catch (error) {
    console.log(error.message);
  }
};

const logout = async (req, res) => {
  try {
    req.session.destroy();
    res.redirect("/");
  } catch (error) {
    console.log(error.message);
  }
};
const loadDashboard = async (req, res) => {
  try {
 
    const users = await User.find({ _id: { $ne: req.session.user._id } });
    const userResponse = {
      user: req.session.user, // current user
      users: users, // all users
    };
    res.render("dashboard", userResponse);
  } catch (error) {
    console.log(error.message);

    if (!res.headersSent) {
      return res.status(500).send("Server Error");
    }
  }
};



const getMessages = async (req, res) => {
  try {
    const myId = req.session.user._id;
    const otherId = req.params.userId;

    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: otherId },
        { senderId: otherId, receiverId: myId }
      ]
    }).sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error fetching messages" });
  }
};

module.exports = {
  registerLoad,
  register,
  loginLoad,
  login,
  logout,
  loadDashboard,
  getMessages
};
