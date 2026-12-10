// TEMPORARY SHARED-SKELETON STUB.
// Replace with Member 1's session/JWT authentication middleware at merge time.
function currentUser(req, res, next) {
  req.user = {
    id: Number(req.header("x-user-id") || 1),
    role: String(req.header("x-user-role") || "admin").toLowerCase()
  };
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Forbidden: admin access required." });
  }
  next();
}

module.exports = { currentUser, requireAdmin };
