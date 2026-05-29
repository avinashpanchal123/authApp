const express = require("express");
const routes = express.Router();
const jwt = require("jsonwebtoken");
const {
	createUser,
	loginUser,
	getCurrentUser,
} = require("../controllers/authController");

const authenticateToken = (req, res, next) => {
	const cookieToken = req.cookies && req.cookies.token ? req.cookies.token : null;
	const authHeader = req.headers.authorization;
	const token = authHeader && authHeader.startsWith("Bearer ")
		? authHeader.slice(7)
		: cookieToken;

	if (!token) {
		return res.status(401).json({
			message: "Missing authorization token",
		});
	}

	const secret = process.env.JWT_SECRET;

	if (!secret) {
		return res.status(500).json({
			message: "JWT secret is not configured",
		});
	}

	try {
		req.user = jwt.verify(token, secret);
		next();
	} catch (error) {
		return res.status(401).json({
			message: "Invalid or expired token",
			error: error.message,
		});
	}
};

routes.post("/signup", createUser);
routes.post("/login", loginUser);
routes.get("/me", authenticateToken, getCurrentUser);
routes.post("/logout", (req, res) => {
	res.clearCookie("token");
	return res.status(200).json({ message: "Logged out" });
});

module.exports = routes;


