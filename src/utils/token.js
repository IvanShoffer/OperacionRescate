const jwt = require("jsonwebtoken");

function signToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET || "super-secret",
    { expiresIn: process.env.JWT_EXPIRES_IN || "1h" }
  );
}

module.exports = {
  signToken
};
