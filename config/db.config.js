const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.DB_URI);

    console.log("DB is Connected");
  } catch (err) {
    console.error(`error: ${(err, message)}`);
    process.exit(1);
  }
};
module.exports = connectDB;
