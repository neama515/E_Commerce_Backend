const express = require("express");
const router = express.Router();
const { authanticate } = require("../middlewares/auth.middleware");
const { authorized } = require("../middlewares/role.middleware");
const {
  createOrder,
  updateOrder,
  cancelOrderByUser,
  getMyOrders,
  getSingleOrder,
  requestRefund,
  getAllOrders,
  updateOrderStatus,
  cancelByAdmin,
  approveRefund,
} = require("../controllers/order.controller");

router.post("/", authanticate, authorized("user"), createOrder);

router.put("/:orderId", authanticate, authorized("user"), updateOrder);

router.patch(
  "/:orderId/cancel",
  authanticate,
  authorized("user"),
  cancelOrderByUser,
);

router.get("/my-orders", authanticate, authorized("user"), getMyOrders);

router.get("/:orderId", authanticate, authorized("user"), getSingleOrder);

router.post(
  "/:orderId/refund",
  authanticate,
  authorized("user"),
  requestRefund,
);

// admin routes
router.get("/", authanticate, authorized("admin"), getAllOrders);

router.patch(
  "/:orderId/status",
  authanticate,
  authorized("admin"),
  updateOrderStatus,
);

router.patch(
  "/:orderId/cancel-admin",
  authanticate,
  authorized("admin"),
  cancelByAdmin,
);

router.patch(
  "/:orderId/refund/approve",
  authanticate,
  authorized("admin"),
  approveRefund,
);

module.exports = router;
