const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

exports.authanticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ message: "error", err: "Unauthorized , no token provided" });
  }
  console.log(authHeader);

  const token = authHeader.split(" ")[1];

  try {
    const decode = jwt.verify(token, process.env.SECRET_KEY);
    const myUser = await User.findById(decode.id).select("-password");
    if (!myUser) {
      return res.status(401).json({
        message: "error",
        err: "Unauthorized",
      });
    }

    req.user = myUser;
    next();
  } catch (err) {
    return res.status(403).json({ message: "error", err: "Invalid user" });
  }
};
