const express = require("express");
const user_route = express();
const bodyParser = require("body-parser");
const session = require("express-session");
const { SESSION_SECRET } = process.env;
const userController = require("../controllers/userController");
const auth = require("../middlewares/auth");
user_route.use(
  session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
  }),
);

user_route.use(bodyParser.json());
user_route.use(bodyParser.urlencoded({ extended: true }));


user_route.use(express.static("public"));
const path = require("path");
const multer = require("multer");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "../public/images"));
  },
  filename: function (req, file, cb) {
    const name = Date.now() + "-" + file.originalname;
    cb(null, name);
  },
});

const upload = multer({ storage: storage });


user_route.get("/register", auth.isLogout, userController.registerLoad);
user_route.post("/register", upload.single("image"), userController.register);
user_route.get("/", auth.isLogout, userController.loginLoad);
user_route.post("/", userController.login);
user_route.get("/logout", auth.isLogin, userController.logout);
user_route.get("/dashboard", auth.isLogin, userController.loadDashboard);
user_route.get("/messages/:userId", auth.isLogin, userController.getMessages);

module.exports = user_route;
