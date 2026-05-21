const express = require("express");
const router = express.Router();

const {
  addSubCategory,
  getSubCategories,
  getSingleSubCategory,
  updateSubCategory,
  deleteSubCategory,
  activateSubCategory,
  deactivateSubCategory,
} = require("../controllers/subCategory.controller");
const { authanticate } = require("../middlewares/auth.middleware");
const { authorized } = require("../middlewares/role.middleware");
router.post("/",authanticate,
  authorized("admin"),
   addSubCategory);

router.get("/", getSubCategories);

router.get("/:id", getSingleSubCategory);

router.put("/:id",authanticate,
  authorized("admin"),
   updateSubCategory);

router.delete("/:id",authanticate,
  authorized("admin"),
   deleteSubCategory);

router.patch("/:id/activate",authanticate,
  authorized("admin"),
   activateSubCategory);

router.patch("/:id/deactivate",authanticate,
  authorized("admin"),
   deactivateSubCategory);

module.exports = router;
