const { getUserByGoogleUserId } = require("../services/OAuthService");

const checkPermissions = () => {
  return async (req, res, next) => {
    const user = await getUserByGoogleUserId(req.userId);

    if (user?.isAdmin) {
      next();
    } else {
      res.sendStatus(403);
    }
  };
};

module.exports = { checkPermissions };
