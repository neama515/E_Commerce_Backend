const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const addressSchema = new mongoose.Schema(
  {
    label: { type: String, enum: ["home", "work", "other"], default: "home" },
    city: String,
    street: String,
    building: String,
    floor: String,
    apartment: String,
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true },
);
const cartItemSchema = new mongoose.Schema(
  {
    prodId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },

    price: {
      type: Number,
      required: true,
    },

    isPriceChanged: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: {
      type: String,
      unique: true,
      match: /.+\@.+\..+/,
      required: false,
      sparse: true,
    },
    password: { type: String, required: true,  select: false},
    addresses: [addressSchema],
    phone: {
      type: String,
      required: true,
      unique: true,
      match: /^01[0125][0-9]{8}$/,
    },
    gender: { type: String, enum: ["male", "female", "other"] },
    role: { type: String, enum: ["user", "admin"], default: "user" },

    cart: {
      items: [cartItemSchema],

      totalPrice: {
        type: Number,
        default: 0,
      },
    },
  },
  {
    timestamps: true,
  },
);

userSchema.pre("save", async function () {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 12);
  }
});
userSchema.methods.correctPassword = async function (inputPassword) {
  return await bcrypt.compare(inputPassword, this.password);
};
module.exports = mongoose.model("User", userSchema);
