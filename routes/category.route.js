const express = require("express");
const router = express.Router();

const {
  getCategories,
  getSingleCategory,
  addCategory,
  updateCategory,
  deleteCategory,
  activateCategory,
  deactiveCategory,
} = require("../controllers/category.controller");
const { authanticate } = require("../middlewares/auth.middleware");
const { authorized } = require("../middlewares/role.middleware");
router.get("/", getCategories);
router.get("/:id", getSingleCategory);

router.post("/", authanticate, authorized("admin"), addCategory);

router.put("/:id", authanticate, authorized("admin"), updateCategory);

router.delete("/:id", authanticate, authorized("admin"), deleteCategory);

router.patch(
  "/:id/activate",
  authanticate,
  authorized("admin"),
  activateCategory,
);
router.patch(
  "/:id/deactivate",
  authanticate,
  authorized("admin"),
  deactiveCategory,
);

module.exports = router;
