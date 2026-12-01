import mongoose from "mongoose";

const Schema = mongoose.Schema;

const clientSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 15,
    },
    address: {
      type: String,
      trim: true,
    },
    nationalId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 14,
      maxlength: 14,
    },
  },
  { timestamps: true }
);

const Client = mongoose.model("client", clientSchema);

export default Client;