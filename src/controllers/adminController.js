const { users } = require("../data/db");

function listUsers(req, res) {
  const publicUsers = users.map(({ password, ...user }) => user);
  return res.status(200).json({
    total: users.length,
    users: publicUsers
  });
}

module.exports = {
  listUsers
};
