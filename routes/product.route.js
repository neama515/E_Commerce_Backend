const express = require("express");
const router = express.Router();

const {
  getProducts,
  addProduct,
  getProductBySlug,
  updateProduct,
  deleteProduct,
  getProductsByCategory,
  getProductsBySubCategory,
} = require("../controllers/product.controller");

const { upload } = require("../middlewares/upload.middleware");
const { authanticate } = require("../middlewares/auth.middleware");
const { authorized } = require("../middlewares/role.middleware");

router.get("/", getProducts);

router.get("/category/:categoryId", getProductsByCategory);

router.get("/subcategory/:subCategoryId", getProductsBySubCategory);

router.get("/slug/:slug", getProductBySlug);

router.post(
  "/",
  authanticate,
  authorized("admin"),
  upload.single("imgURL"),
  addProduct,
);

router.put(
  "/:id",
  authanticate,
  authorized("admin"),
  upload.single("imgURL"),
  updateProduct,
);

router.delete("/:id", authanticate, authorized("admin"), deleteProduct);

module.exports = router;
