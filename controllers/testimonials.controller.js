const Testimonial = require("../models/testimonials.model");
const AppError = require("../utilites/appError.uti");
const catchAsync = require("../utilites/catchAsync.uti");


exports.createTestimonial = catchAsync(async (req, res, next) => {
  const { content, stars } = req.body;

  if (!content || !stars) {
    return next(new AppError("Content and stars are required", 400));
  }

  if (stars < 1 || stars > 5) {
    return next(new AppError("Stars must be between 1 and 5", 400));
  }

  const testimonial = await Testimonial.create({
    userId: req.user._id,
    content,
    stars,
  });

  res.status(201).json({
    message: "Testimonial submitted successfully",
    testimonial,
  });
});



exports.updateTestimonial = catchAsync(async (req, res, next) => {
  const { content, stars } = req.body;

  const testimonial = await Testimonial.findById(req.params.id);

  if (!testimonial) {
    return next(new AppError("Testimonial not found", 404));
  }

  if (testimonial.userId.toString() !== req.user._id.toString()) {
    return next(new AppError("Unauthorized", 403));
  }

  if (content) {
    testimonial.content = content;
  }

  if (stars) {
    if (stars < 1 || stars > 5) {
      return next(new AppError("Stars must be between 1 and 5", 400));
    }
    testimonial.stars = stars;
  }

testimonial.status = "pending";
  await testimonial.save();

  res.status(200).json({
    message: "Testimonial updated successfully",
    testimonial,
  });
});

exports.deleteTestimonial = catchAsync(async (req, res, next) => {
  const testimonial = await Testimonial.findById(req.params.id);

  if (!testimonial) {
    return next(new AppError("Testimonial not found", 404));
  }

  if (testimonial.userId.toString() !== req.user._id.toString()) {
    return next(new AppError("Unauthorized", 403));
  }

  await testimonial.deleteOne();

  res.status(200).json({
    message: "Testimonial deleted successfully",
  });
});
exports.getTestimonials = catchAsync(async (req, res) => {
  const testimonials = await Testimonial.find()
    .populate("userId", "name")
    .sort("-createdAt");

  res.status(200).json({
    results: testimonials.length,
    testimonials,
  });
});
exports.getApprovedTestimonials = catchAsync(async (req, res) => {
  const testimonials = await Testimonial.find({
    status: "approved",
  })
    .populate("userId", "name")
    .sort("-createdAt");

  res.status(200).json({
    testimonials,
  });
});
exports.approveTestimonial = catchAsync(async (req, res, next) => {
  const testimonial = await Testimonial.findById(req.params.id);

  if (!testimonial) {
    return next(new AppError("Testimonial not found", 404));
  }


  testimonial.status = "approved";

  await testimonial.save();


  res.status(200).json({
    message: "Testimonial approved successfully",
    testimonial,
  });
});



exports.markAsViewed = catchAsync(async (req, res, next) => {
  const testimonial = await Testimonial.findById(req.params.id);

  if (!testimonial) {
    return next(new AppError("Testimonial not found", 404));
  }

  testimonial.isViewed = true;

  await testimonial.save();

  res.status(200).json({
    message: "Marked as viewed",
    testimonial,
  });
});
exports.refuseTestimonial = catchAsync(async (req, res, next) => {
  const testimonial = await Testimonial.findById(req.params.id);

  if (!testimonial) {
    return next(new AppError("Testimonial not found", 404));
  }

  testimonial.status = "refused";

  await testimonial.save();

  res.status(200).json({
    message: "Testimonial refused",
    testimonial,
  });
});