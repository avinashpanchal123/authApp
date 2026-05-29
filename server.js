const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
require('dotenv').config();
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const jwt = require("jsonwebtoken");
const User = require("./models/User");

const app = express();
const PORT = 5080;
app.set("view engine", "ejs");
app.set("views", "/Users/avinash/Documents/students-github-repos/backend-sessions/authApp/views");
app.use(cors({
  origin: true,
  credentials: true,
}));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static("public"));

app.use("/api/auth", authRoutes);

const requireAuth = async (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return res.redirect("/login");
  }

  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return res.status(500).send("JWT secret is not configured");
  }

  try {
    req.user = jwt.verify(token, secret);
    const user = await User.findById(req.user.userId).select("-password");

    if (!user) {
      res.clearCookie("token");
      return res.redirect("/login");
    }

    req.userRecord = user;
    next();
  } catch (error) {
    res.clearCookie("token");
    return res.redirect("/login");
  }
};

app.get("/", (req, res) => {
  if (req.cookies.token) {
    return res.redirect("/dashboard");
  }

  return res.render("index", { title: "Auth App" });
});

app.get("/signup", (req, res) => {
  return res.render("signup", { title: "Create account" });
});

app.get("/login", (req, res) => {
  return res.render("login", { title: "Sign in" });
});

app.get("/dashboard", requireAuth, (req, res) => {
  return res.render("dashboard", {
    title: "Dashboard",
    user: req.userRecord,
  });
});

app.post("/logout", (req, res) => {
  res.clearCookie("token");
  return res.redirect("/login");
});


connectDB();

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});