const express = require("express");
const router = express.Router();

const { getSalesReport } = require("../controllers/reports.controller");
const { authanticate } = require("../middlewares/auth.middleware");
const { authorized } = require("../middlewares/role.middleware");

router.get("/sales", authanticate, authorized("admin"), getSalesReport);

module.exports = router;
