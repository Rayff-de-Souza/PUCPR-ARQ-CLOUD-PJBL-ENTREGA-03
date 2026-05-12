const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    weightKg: { type: Number, required: true },
    destination: { type: String, required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
