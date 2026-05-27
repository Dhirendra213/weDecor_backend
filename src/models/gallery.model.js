import mongoose from "mongoose";

const CATEGORIES = [
  "Wedding Stage",
  "Haldi & Mehndi",
  "Birthday Party",
  "Baby Shower",
  "Anniversary",
  "Reception & Sangeet",
];

const gallerySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
      default: "",
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: {
        values: CATEGORIES,
        message: `Category must be one of: ${CATEGORIES.join(", ")}`,
      },
    },
    mediaType: {
      type: String,
      required: [true, "Media type is required"],
      enum: ["image", "video"],
    },
    mediaUrl: {
      type: String,
      required: [true, "Media URL is required"],
    },
    publicId: {
      type: String,
      required: [true, "Public ID is required for cloud storage management"],
    },
    thumbnailUrl: {
      type: String,
      default: "",
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
gallerySchema.index({ category: 1, isActive: 1, createdAt: -1 });
gallerySchema.index({ mediaType: 1 });

export { CATEGORIES };
const Gallery = mongoose.model("Gallery", gallerySchema);
export default Gallery;
