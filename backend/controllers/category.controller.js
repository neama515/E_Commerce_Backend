const Category = require("../models/category.model");
const Product = require("../models/product.model");
const AppError = require("../utilites/appError.uti");
const catchAsync = require("../utilites/catchAsync.uti");


exports.getCategories = catchAsync(async (req, res) => {
  const categories = await Category.find({
    isDeleted: false,
  });

  res.status(200).json({
    results: categories.length,
    categories,
  });
});


exports.getSingleCategory = catchAsync(async (req, res, next) => {
  const category = await Category.findById(req.params.id);

  if (!category || category.isDeleted) {
    return next(new AppError("Category not found", 404));
  }

  const products = await Product.find({
    categoryId: category._id,
    isDeleted: false,
  });

  res.status(200).json({
    category,
    products,
  });
});

exports.addCategory = catchAsync(async (req, res, next) => {
  const { name } = req.body;

  if (!name) {
    return next(new AppError("Category name is required", 400));
  }

  const exists = await Category.findOne({ name });

  if (exists) {
    return next(new AppError("Category already exists", 400));
  }

  const category = await Category.create({ name });

  res.status(201).json({
    message: "Category created successfully",
    category,
  });
});

exports.updateCategory = catchAsync(async (req, res, next) => {
  const id = req.params.id;

  const category = await Category.findById(id);

  if (!category || category.isDeleted) {
    return next(new AppError("Category not found", 404));
  }

  const { name, isActive } = req.body;

  const updateData = {};

  if (name) updateData.name = name;

  if (typeof isActive === "boolean") {
    updateData.isActive = isActive;
  }

  const updatedCategory = await Category.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    message: "Category updated successfully",
    data: updatedCategory,
  });
});


exports.deleteCategory = catchAsync(async (req, res, next) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    return next(new AppError("Category not found", 404));
  }

  if (category.isDeleted) {
    return next(new AppError("Category already deleted", 400));
  }

  category.isDeleted = true;

  await category.save();

  res.status(200).json({
    message: "Category deleted successfully",
    category,
  });
});


exports.activateCategory = catchAsync(async (req, res, next) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    return next(new AppError("Category not found", 404));
  }

  category.isActive = true;

  await category.save();

  res.status(200).json({
    message: "Category activated successfully",
    category,
  });
});


exports.deactiveCategory = catchAsync(async (req, res, next) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    return next(new AppError("Category not found", 404));
  }

  category.isActive = false;

  await category.save();

  res.status(200).json({
    message: "Category deactivated successfully",
    category,
  });
});
