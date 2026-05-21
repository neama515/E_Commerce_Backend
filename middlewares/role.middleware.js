exports.authorized = (...allowedRoles) => {
  return (req, res, next) => {
    console.log(allowedRoles);
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "error",
        err: "access denied",
      });
    }

    next();
  };
};
