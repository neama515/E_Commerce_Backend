const Order = require("../models/order.model");
const User = require("../models/user.model");
const Product = require("../models/product.model");
const AppError = require("../utilites/appError.uti");

const catchAsync = require("../utilites/catchAsync.uti");

exports.createOrder = catchAsync(async (req, res, next) => {
  let { address } = req.body;
  console.log("Request Body:", req.body);
  const user = await User.findById(req.user._id).populate("cart.items.prodId");

  if (!user.cart.items.length) {
    return next(new AppError("Cart is empty", 400));
  }

  console.log("User Cart:", user.cart);
  const orderItems = [];
  let totalPrice = 0;

  const orderAddress =
    typeof address === "string"
      ? address
      : `${address.city}, ${address.street}, building ${address.building}${
          address.floor ? `, floor ${address.floor}` : ""
        }${address.apartment ? `, apartment ${address.apartment}` : ""}`;

 for (const item of user.cart.items) {
   const product = item.prodId;

   if (!product || product.isDeleted) {
     return next(new AppError("Product not available", 400));
   }

   const quantity = Number(item.count || item.quantity);
 console.log(
   "Product:",
   product.name,
   "Requested Quantity:",
   quantity,
   "Available Stock:",
   product.stock,
 );
   if (!quantity || isNaN(quantity) || quantity <= 0) {
     return next(new AppError("Invalid product quantity in cart", 400));
   }

   console.log(
     "Product:",
     product.name,
     "Requested Quantity:",
     quantity,
     "Available Stock:",
     product.stock,
   );

   if (product.stock < quantity) {
     return next(
       new AppError(
         `Not enough stock for ${product.name}, only ${product.stock} available`,
         400,
       ),
     );
   }

   if (product.price !== item.price) {
     return next(
       new AppError(`Price changed for ${product.name}, add again`, 400),
     );
   }

   product.stock = Number(product.stock) - quantity;

   await product.save();

   orderItems.push({
     productId: product._id,
     quantity,
     price: product.price,
   });

   totalPrice += product.price * quantity;
 }

  const order = await Order.create({
    user: user._id,
    products: orderItems,
    totalPrice,
    address: orderAddress,
  });

  user.cart.items = [];
  user.cart.totalPrice = 0;

  await user.save();

  res.status(201).json({
    message: "Order created successfully",
    order,
  });
});

exports.updateOrder = catchAsync(async (req, res, next) => {
  const { address, products } = req.body;
  const { orderId } = req.params;

  const order = await Order.findById(orderId);

  if (!order) {
    return next(new AppError("Order not found", 404));
  }

  if (order.user.toString() !== req.user._id.toString()) {
    return next(new AppError("Unauthorized", 403));
  }

  if (order.status !== "pending") {
    return next(new AppError("Cannot update order", 400));
  }

  // order products use quantity
  for (const item of order.products) {
    const product = await Product.findById(item.productId);

    if (product) {
      product.stock += item.quantity;
      await product.save();
    }
  }

  let updatedProducts = [];
  let totalPrice = 0;

  for (const item of products) {
    const product = await Product.findById(item.productId);

    if (!product || product.isDeleted) {
      return next(
        new AppError(`${product?.name || "Product"} not available`, 400),
      );
    }

    if (product.stock < item.quantity) {
      return next(
        new AppError(
          `Not enough stock for ${product.name} the only available are ${product.stock}`,
          400,
        ),
      );
    }

    if (product.price !== item.price) {
      return next(
        new AppError(`Price changed for ${product.name}, add it again`, 400),
      );
    }

    product.stock -= item.quantity;

    await product.save();

    updatedProducts.push({
      productId: product._id,
      quantity: item.quantity,
      price: product.price,
    });

    totalPrice += product.price * item.quantity;
  }

  order.products = updatedProducts;
  order.totalPrice = totalPrice;

  if (address) {
    order.address = address;
  }

  await order.save();

  res.status(200).json({
    message: "Order updated successfully",
    order,
  });
});

exports.cancelOrderByUser = catchAsync(async (req, res, next) => {
  const { orderId } = req.params;

  const order = await Order.findById(orderId);

  if (!order) {
    return next(new AppError("Order not found", 404));
  }

  if (order.user.toString() !== req.user._id.toString()) {
    return next(new AppError("Unauthorized", 403));
  }

  if (!["pending", "preparing"].includes(order.status)) {
    return next(new AppError("Cannot cancel order", 400));
  }

  for (const item of order.products) {
    const product = await Product.findById(item.productId);

    if (product) {
      product.stock += item.quantity;
      await product.save();
    }
  }

  order.status = "cancelByUser";

  await order.save();

  res.status(200).json({
    message: "Order cancelled",
    order,
  });
});

exports.getMyOrders = catchAsync(async (req, res) => {
  const orders = await Order.find({
    user: req.user._id,
  }).sort("-createdAt");

  res.status(200).json({
    results: orders.length,
    orders,
  });
});

exports.getSingleOrder = catchAsync(async (req, res, next) => {
  const order = await Order.findById(req.params.orderId);

  if (!order) {
    return next(new AppError("Order not found", 404));
  }

  if (order.user.toString() !== req.user._id.toString()) {
    return next(new AppError("Unauthorized", 403));
  }

  res.status(200).json({ order });
});

exports.requestRefund = catchAsync(async (req, res, next) => {
  const { orderId } = req.params;
  const { reason } = req.body;

  const order = await Order.findById(orderId);

  if (!order) {
    return next(new AppError("Order not found", 404));
  }

  if (order.user.toString() !== req.user._id.toString()) {
    return next(new AppError("Unauthorized", 403));
  }

  if (order.status !== "delivered") {
    return next(new AppError("Refund only for delivered orders", 400));
  }

  if (order.refundStatus !== "none") {
    return next(new AppError("Already requested", 400));
  }

  order.refundStatus = "requested";
  order.refundReason = reason;

  await order.save();

  res.status(200).json({
    message: "Refund requested",
    order,
  });
});

//////////////////// admin ////////////////////

exports.getAllOrders = catchAsync(async (req, res) => {
  const orders = await Order.find()
    .populate("user", "name phone")
    .sort("-createdAt");

  res.status(200).json({
    results: orders.length,
    orders,
  });
});

exports.updateOrderStatus = catchAsync(async (req, res, next) => {
  const { orderId } = req.params;
  const { status } = req.body;

  const order = await Order.findById(orderId);

  if (!order) {
    return next(new AppError("Order not found", 404));
  }

  order.status = status;

  await order.save();

  res.status(200).json({
    message: "Status updated",
    order,
  });
});

exports.cancelByAdmin = catchAsync(async (req, res, next) => {
  const { orderId } = req.params;

  const order = await Order.findById(orderId);

  if (!order) {
    return next(new AppError("Order not found", 404));
  }

  if (
    ["delivered", "shipped", "cancelByUser", "cancelByAdmin"].includes(
      order.status,
    )
  ) {
    return next(new AppError("Cannot cancel this order", 400));
  }

  // order products use quantity
  for (const item of order.products) {
    const product = await Product.findById(item.productId);

    if (product) {
      product.stock += item.quantity;
      await product.save();
    }
  }

  order.status = "cancelByAdmin";

  await order.save();

  res.status(200).json({
    message: "Cancelled by admin",
    order,
  });
});

exports.approveRefund = catchAsync(async (req, res, next) => {
  const order = await Order.findById(req.params.orderId);

  if (!order) {
    return next(new AppError("Order not found", 404));
  }

  if (order.refundStatus !== "requested") {
    return next(new AppError("No refund request", 400));
  }

  order.refundStatus = "approved";

  await order.save();

  res.status(200).json({
    message: "Refund approved",
    order,
  });
});
