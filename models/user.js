const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: [true, "Please provide a service type"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Please provide a description"],
      trim: true,
    },
    location: {
      type: String,
      required: [true, "Please provide a service location"],
      trim: true,
    },
    estimate_price: {
      type: Number,
      required: [true, "Please provide an estimated price"],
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
    name: {
      type: String,
      required: [true, "Please provide a name"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Please provide an email"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Please provide a password"],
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
      select: false, // hidden from normal queries
    },
    resetCodeExpires: {
      type: Date,
      select: false,
    },
    resetCodeVerified: {
      type: Boolean,
      default: false,
      select: false,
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
