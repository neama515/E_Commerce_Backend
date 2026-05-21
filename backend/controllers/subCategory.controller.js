const SubCategory = require("../models/subCategory.model");
const Category = require("../models/category.model");
const AppError = require("../utilites/appError.uti");
const catchAsync = require("../utilites/catchAsync.uti");

exports.addSubCategory = catchAsync(async (req, res, next) => {
  const { name, categoryId } = req.body;

  if (!name || !categoryId) {
    return next(new AppError("name and categoryId are required", 400));
  }

  const category = await Category.findById(categoryId);

  if (!category || category.isDeleted) {
    return next(new AppError("Category not found", 404));
  }

  const exists = await SubCategory.findOne({ name, categoryId });

  if (exists) {
    return next(new AppError("SubCategory already exists", 400));
  }

  const subCategory = await SubCategory.create({
    name,
    categoryId,
  });

  res.status(201).json({
    message: "SubCategory created",
    data: subCategory,
  });
});

exports.getSubCategories = catchAsync(async (req, res) => {
  const subCategories = await SubCategory.find({ isDeleted: false }).populate(
    "categoryId",
    "name",
  );

  res.status(200).json({
    results: subCategories.length,
    data: subCategories,
  });
});

exports.getSingleSubCategory = catchAsync(async (req, res, next) => {
  const subCategory = await SubCategory.findById(req.params.id).populate(
    "categoryId",
    "name",
  );

  if (!subCategory || subCategory.isDeleted) {
    return next(new AppError("SubCategory not found", 404));
  }

  const products = await Product.find({
    subCategoryId: subCategory._id,
    isDeleted: false,
  });

  res.status(200).json({
    subCategory,
    products,
  });
});

exports.updateSubCategory = catchAsync(async (req, res, next) => {
  const { name, categoryId, isActive } = req.body;

  const subCategory = await SubCategory.findById(req.params.id);

  if (!subCategory || subCategory.isDeleted) {
    return next(new AppError("SubCategory not found", 404));
  }

  const updateData = {};

  if (name) updateData.name = name;

  if (typeof isActive === "boolean") {
    updateData.isActive = isActive;
  }

  if (categoryId) {
    const category = await Category.findById(categoryId);

    if (!category || category.isDeleted) {
      return next(new AppError("Category not found", 404));
    }

    updateData.categoryId = categoryId;
  }

  const updated = await SubCategory.findByIdAndUpdate(
    req.params.id,
    updateData,
    { new: true, runValidators: true },
  );

  res.status(200).json({
    message: "SubCategory updated",
    data: updated,
  });
});

exports.deleteSubCategory = catchAsync(async (req, res, next) => {
  const subCategory = await SubCategory.findById(req.params.id);

  if (!subCategory) {
    return next(new AppError("SubCategory not found", 404));
  }

  subCategory.isDeleted = true;

  await subCategory.save();

  res.status(200).json({
    message: "SubCategory deleted",
    data: subCategory,
  });
});

exports.activateSubCategory = catchAsync(async (req, res, next) => {
  const subCategory = await SubCategory.findById(req.params.id);

  if (!subCategory || subCategory.isDeleted) {
    return next(new AppError("SubCategory not found", 404));
  }

  subCategory.isActive = true;

  await subCategory.save();

  res.status(200).json({
    message: "SubCategory activated",
    data: subCategory,
  });
});

exports.deactivateSubCategory = catchAsync(async (req, res, next) => {
  const subCategory = await SubCategory.findById(req.params.id);

  if (!subCategory || subCategory.isDeleted) {
    return next(new AppError("SubCategory not found", 404));
  }

  subCategory.isActive = false;

  await subCategory.save();

  res.status(200).json({
    message: "SubCategory deactivated",
    data: subCategory,
  });
});
