const express = require("express");

const dotEnv = require("dotenv");
dotEnv.config();

const connectDB = require("./config/db.config");
connectDB();
const corsMiddleware = require("./middlewares/cors.middleware");

const port = process.env.PORT;
const path = require("path");

const app = express();
app.use(corsMiddleware);

app.use(express.json());
app.use("/api/files", express.static(path.join(__dirname, "uploads")));

app.use("/api/v1/auth", require("./routes/auth.route"));

app.use("/api/v1/products", require("./routes/product.route"));
app.use("/api/v1/category", require("./routes/category.route"));

app.use("/api/v1/order", require("./routes/order.route"));
app.use("/api/v1/subCategory", require("./routes/subCategory.route"));
app.use("/api/v1/testimonials", require("./routes/testimonials.route"));
app.use("/api/v1/cart", require("./routes/cart.route"));
app.use("/api/v1/reports", require("./routes/reports.route"));

const AppError = require("./utilites/appError.uti");
app.use((req, res, next) => {
  next(new AppError(`can't find ${req.originalUrl}`, 404));
});

const errorHandler = require("./middlewares/errorHandler.middleware");
app.use(errorHandler);

app.listen(port, () => {
  console.log(`Server started at port: ${port}`);
});
