const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    location: {
      type: String,
      trim: true,
    },
    estimate_price: {
      type: Number,
    },
    status: {
      type: String,
      enum: ["request", "pending", "completed", "cancelled"],
      default: "request",
    },
  },
  {
    timestamps: true,
  },
);

const UserSchema = new mongoose.Schema(
  {
    firstname: {
      type: String,
      trim: true,
    },
    lastname: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
    phonenumber: {
      type: String,
    },
    password: {
      type: String,
      minlength: 6,
      select: false,
    },
    balance: {
      type: Number,
      default: 0,
    },
    referralCode: {
      type: String,
      unique: true,
    },
    resetCode: {
      type: String,
    },
    resetCodeExpires: {
      type: Date,
    },
    resetCodeVerified: {
      type: Boolean,
      default: false,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    orders: [OrderSchema],
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("User", UserSchema);
