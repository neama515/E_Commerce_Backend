const express = require("express");
const router = express.Router();

const {
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
  getTestimonials,
  approveTestimonial,
  markAsViewed,
} = require("../controllers/testimonials.controller")

const { authanticate } = require("../middlewares/auth.middleware");
const { authorized } = require("../middlewares/role.middleware");

router.post("/", authanticate, authorized("user"), createTestimonial);

router.get("/", getTestimonials);

router.put("/:id", authanticate, authorized("user"), updateTestimonial);

router.delete("/:id", authanticate, authorized("user"), deleteTestimonial);

// admin only
router.patch(
  "/:id/approve",
  authanticate,
  authorized("admin"),
  approveTestimonial,
);

router.patch("/:id/viewed", authanticate, authorized("admin"), markAsViewed);

module.exports = router;
