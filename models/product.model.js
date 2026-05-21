const mongoose = require("mongoose");
const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  desc: { type: String },
  imgUrl: String,
  stock: Number,
  price: Number,
  slug: { type: String, unique: true },
  isDeleted: { type: Boolean, default: false },
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category",
    required: true,
  },

  subCategoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "SubCategory",
  },
});
module.exports=mongoose.model('Product',productSchema)