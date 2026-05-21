const mongoose = require("mongoose");
const slugify = require("slugify");

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, unique: true },
  isDeleted: { type: Boolean, default: false },
  isActive:{ type: Boolean, default: true },
 
});

categorySchema.pre("save", function (next) {
  if (this.name) {
    this.slug = slugify(this.name, {
      lower: true,
      strict: true,
    });
  }

  next();
});

module.exports = mongoose.model("Category", categorySchema);
