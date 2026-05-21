const AppError = require("../utilites/appError.uti");
const catchAsync = require("../utilites/catchAsync.uti");
const User = require("../models/user.model");
const jwt = require("jsonwebtoken");
createToken = (user) => {
  return jwt.sign({ id: user._id }, process.env.SECRET_KEY, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};
exports.register = catchAsync(async (req, res) => {
  const { name, password, email, role } = req.body;
  const phone = req.body.phone?.trim();

  const existedUser = await User.findOne({ phone });

  if (existedUser) {
    throw new AppError("This phone number already has an account", 409);
  }
  const newUser = await User.create({
    name,
    phone,
    password,
    ...(email && { email }),
    role,
  });
  const token = createToken(newUser);
  res.status(201).json({
    message: "you registered successfully",

    token,

    newUser,
  });
});

exports.login = catchAsync(async (req, res) => {
  const { password } = req.body;
  const phone = req.body.phone?.trim();

const myUser = await User.findOne({ phone }).select("+password");
  if (!myUser) {
    throw new AppError("Invalid credentials", 404);
  }
  if (myUser && (await myUser.correctPassword(password))) {
    const token = createToken(myUser);
    return res.status(200).json({
      message: "user is logged in",
      data: token,
      user: {
        _id: myUser._id,
        name: myUser.name,
        phone: myUser.phone,
        email: myUser.email,
        gender: myUser.gender,
        role: myUser.role,
      },
    });
  }
  throw new AppError("Invalid credentials", 401);
});
