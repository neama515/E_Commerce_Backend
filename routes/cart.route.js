const express = require("express");
const router = express.Router();

const {
  getCart,
  addToCart,
  removeFromCart,
} = require("../controllers/cart.controller");

const { authanticate } = require("../middlewares/auth.middleware");

router.get("/", authanticate, getCart);

router.post("/add", authanticate, addToCart);

router.patch("/remove", authanticate, removeFromCart);

module.exports = router;
