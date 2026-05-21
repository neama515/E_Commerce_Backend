const Product = require("../models/product.model");
const AppError = require("../utilites/appError.uti");
const catchAsync = require("../utilites/catchAsync.uti");
const { logger } = require("../utilites/logger.uti");
const Category = require("../models/category.model");
exports.getProducts = catchAsync(async (req, res) => {
  const myProducts = await Product.find();

  res.status(200).json(myProducts);
  logger.info("product listed");
});

exports.addProduct = catchAsync(async (req, res) => {
  console.log("BODY:", req.body);
  console.log("FILE:", req.file);
  const { name, desc, price, stock, slug ,categoryId } = req.body;
  console.log("categoryId:", categoryId);
  const imgUrl = req.file?.filename;
  const myProduct = await Product.create({
    name,
    desc,
    price,
    stock,
    slug,
    imgUrl,
    categoryId,
    subCategoryId: req.body.subCategoryId,
  });

  res.status(201).json({ message: "produsct created", data: myProduct });
});
exports.getProductBySlug = catchAsync(async (req, res) => {
  const slug = req.params.slug;

  const myProduct = await Product.findOne({ slug });
  if (!myProduct) {
    throw new AppError(`there is no product with slug:${slug}`);
  }
  res.status(200).json({ message: "products list", data: myProduct });
});

// exports.updateProduct = catchAsync(async (req, res) => {
//   const id = req.params.id;
// const { name, desc, price, stock, slug } = req.body;
// const imgUrl = req.file?.filename;

//   const updatedProduct = await Product.findByIdAndUpdate(
//     id,
//     {
//       name,
//       desc,
//       price,
//       stock,
//       slug,
//       imgUrl,
//     },
//     {
//       new: true,
//       runValidators: true,
//     },
//   );
// console.log(req.params.id);
// console.log(req.body);
//   if (!updatedProduct) {
//     throw new AppError(`No product found with this id: ${id}`, 404);
//   }

//   res.status(200).json({
//     message: "product updated successfully",
//     data: updatedProduct,
//   });
// });
exports.updateProduct = catchAsync(async (req, res, next) => {
  const id = req.params.id;

  const { name, desc, price, stock, categoryId } = req.body;

  const imgUrl = req.file?.filename;

  const product = await Product.findById(id);

  if (!product) {
    return next(new AppError("Product not found", 404));
  }

  const updateData = {};

  if (name) updateData.name = name;
  if (desc) updateData.desc = desc;
  if (price) updateData.price = price;
  if (stock) updateData.stock = stock;

  if (imgUrl) updateData.imgUrl = imgUrl;

  if (categoryId) {
    const category = await Category.findById(categoryId);

    if (!category || category.isDeleted) {
      return next(new AppError("Category not found", 404));
    }

    updateData.categoryId = categoryId;
  }

  const updatedProduct = await Product.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    message: "Product updated successfully",
    data: updatedProduct,
  });
});
exports.deleteProduct = catchAsync(async (req, res, next) => {
  const id = req.params.id;
  const myProduct = await Product.findById(id);
  if (!myProduct) {
    return next(new AppError(`There is no product with this id: ${id}`, 404));
  }

  if (myProduct.isDeleted) {
    return next(new AppError(`This product is already deleted`, 400));
  }

  myProduct.isDeleted = true;
  await myProduct.save();

  res.status(200).json({
    message: "Product soft deleted successfully",
    data: myProduct,
  });
});


exports.getProductsByCategory = catchAsync(async (req, res) => {
  const { categoryId } = req.params;

  const products = await Product.find({
    categoryId,
    isDeleted: false,
  });

  res.status(200).json({
    results: products.length,
    products,
  });
});


exports.getProductsBySubCategory = catchAsync(async (req, res) => {
  const { subCategoryId } = req.params;

  const products = await Product.find({
    subCategoryId,
    isDeleted: false,
  });

  res.status(200).json({
    results: products.length,
    products,
  });
});