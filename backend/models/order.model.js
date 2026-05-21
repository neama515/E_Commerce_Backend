const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    products: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
        },

        quantity: {
          type: Number,
          required: true,
          min: 1,
        },

        price: {
          type: Number,
          required: true,
        },

        name: String,
      },
    ],

    totalPrice: {
      type: Number,
      required: true,
    },

    address: {
      type: String,
      required: true,
    },

    status: {
      type: String,

      enum: [
        "pending",
        "preparing",
        "shipped",
        "delivered",
        "refused",
        "cancelByUser",
        "cancelByAdmin",
      ],

      default: "pending",
    },
    refundStatus: {
      type: String,

      enum: ["none", "requested", "approved"],

      default: "none",
    },

    refundReason: String,

    orderedAt: {
      type: Date,
      default: Date.now,
    },
  },

  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Order", orderSchema);
