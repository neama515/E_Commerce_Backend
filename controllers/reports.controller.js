const Order = require("../models/order.model");

const mongoose = require("mongoose");

exports.getSalesReport = async (req, res) => {
  const { startDate, endDate } = req.query;
  const matchStage = {};

  if (startDate || endDate) {
    matchStage.createdAt = {};

    if (startDate) matchStage.createdAt.$gte = new Date(startDate);
    if (endDate) matchStage.createdAt.$lte = new Date(endDate);
  }

  const summary = await Order.aggregate([
    { $match: matchStage },
    { $unwind: "$products" },
    {
      $lookup: {
        from: "users",
        localField: "user",
        foreignField: "_id",
        as: "user",
      },
    },
    {
      $unwind: "$user",
    },
    {
      $lookup: {
        from: "products",
        localField: "products.productId",
        foreignField: "_id",
        as: "product",
      },
    },
    {
      $unwind: "$product",
    },
    {
      $addFields: {
        itemTotalPrice: { $multiply: ["$products.price", "$products.quantity"] },
      },
    },
    {
      $facet: {
        overallStats: [
          {
            $group: {
              _id: null,
              totalSalesAmout: { $sum: "$itemTotalPrice" },
              totalQuantitySold: { $sum: "$products.quantity" },
              totalOfPurchases: { $sum: 1 },
            },
          },
        ],
        topProducts: [
          {
            $group: {
              _id: "$product._id",
              name: { $first: "$product.name" },
              imgURL: { $first: "$product.imgUrl" },
              revenue: { $sum: "$itemTotalPrice" },
              quantity: { $sum: "$products.quantity" },
            },
          },
          {
            $sort: { revenue: -1 },
          },
          { $limit: 5 },
        ],
        topClients: [
          {
            $group: {
              _id: "$user._id",
              name: { $first: "$user.name" },
              email: { $first: "$user.email" },
              totalSpent: { $sum: "$itemTotalPrice" },
              totalPurchases: { $sum: 1 },
              totalQuantity: { $sum: "$products.quantity" },
            },
          },
          {
            $sort: { totalSpent: -1 },
          },
          { $limit: 5 },
        ],
        monthlySales: [
          {
            $group: {
              _id: {
                year: { $year: "$createdAt" },
                month: { $month: "$createdAt" },
              },
              totalRevenue: { $sum: "$itemTotalPrice" },
              totalQuantity: { $sum: "$products.quantity" },
            },
          },
          {
            $sort: { "_id.year": 1, "_id.month": 1 },
          },
        ],
      },
    },
  ]);

  res.status(200).json({
    message: `Sales Report from ${startDate} to: ${endDate}`,
    data: summary,
  });
};
