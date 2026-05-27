import Gallery from "../models/gallery.model.js";
import { cloudinary } from "../config/cloudinary.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

/**
 * @route   GET /api/gallery
 * @desc    Get all gallery items with filters and pagination
 * @access  Public
 */
export const getAllMedia = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 12,
    category,
    mediaType,
    search,
  } = req.query;

  const query = { isActive: true };

  if (category) query.category = category;
  if (mediaType) query.mediaType = mediaType;
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [media, total] = await Promise.all([
    Gallery.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate("uploadedBy", "name"),
    Gallery.countDocuments(query),
  ]);

  res.status(200).json(
    new ApiResponse(200, {
      media,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalItems: total,
        itemsPerPage: parseInt(limit),
      },
    }, "Gallery items retrieved successfully.")
  );
});

/**
 * @route   GET /api/gallery/:id
 * @desc    Get single gallery item by ID
 * @access  Public
 */
export const getMediaById = asyncHandler(async (req, res) => {
  const media = await Gallery.findById(req.params.id).populate(
    "uploadedBy",
    "name"
  );

  if (!media) {
    throw new ApiError(404, "Gallery item not found.");
  }

  res.status(200).json(
    new ApiResponse(200, { media }, "Gallery item retrieved successfully.")
  );
});

/**
 * @route   POST /api/gallery
 * @desc    Upload new media (image or video)
 * @access  Admin only
 */
export const uploadMedia = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "Please upload a file.");
  }

  const { title, description, category } = req.body;

  // Determine media type from file
  const isVideo = req.file.mimetype?.startsWith("video/") ||
    req.file.resource_type === "video";

  const media = await Gallery.create({
    title,
    description: description || "",
    category,
    mediaType: isVideo ? "video" : "image",
    mediaUrl: req.file.path, // Cloudinary URL
    publicId: req.file.filename, // Cloudinary public_id
    thumbnailUrl: isVideo
      ? req.file.path.replace(/\.[^/.]+$/, ".jpg") // Auto thumbnail for videos
      : req.file.path,
    uploadedBy: req.user._id,
  });

  res.status(201).json(
    new ApiResponse(201, { media }, "Media uploaded successfully!")
  );
});

/**
 * @route   PATCH /api/gallery/:id
 * @desc    Update gallery item details
 * @access  Admin only
 */
export const updateMedia = asyncHandler(async (req, res) => {
  const { title, description, category, isActive } = req.body;

  const media = await Gallery.findById(req.params.id);
  if (!media) {
    throw new ApiError(404, "Gallery item not found.");
  }

  // Update only provided fields
  if (title !== undefined) media.title = title;
  if (description !== undefined) media.description = description;
  if (category !== undefined) media.category = category;
  if (isActive !== undefined) media.isActive = isActive;

  await media.save();

  res.status(200).json(
    new ApiResponse(200, { media }, "Gallery item updated successfully.")
  );
});

/**
 * @route   DELETE /api/gallery/:id
 * @desc    Delete gallery item (also removes from Cloudinary)
 * @access  Admin only
 */
export const deleteMedia = asyncHandler(async (req, res) => {
  const media = await Gallery.findById(req.params.id);
  if (!media) {
    throw new ApiError(404, "Gallery item not found.");
  }

  // Delete from Cloudinary
  try {
    const resourceType = media.mediaType === "video" ? "video" : "image";
    await cloudinary.uploader.destroy(media.publicId, {
      resource_type: resourceType,
    });
  } catch (cloudinaryError) {
    console.error("Cloudinary deletion error:", cloudinaryError.message);
    // Continue with DB deletion even if Cloudinary fails
  }

  await Gallery.findByIdAndDelete(req.params.id);

  res.status(200).json(
    new ApiResponse(200, null, "Gallery item deleted successfully.")
  );
});

/**
 * @route   GET /api/gallery/stats
 * @desc    Get gallery statistics
 * @access  Admin only
 */
export const getGalleryStats = asyncHandler(async (req, res) => {
  const [
    totalImages,
    totalVideos,
    categoryStats,
  ] = await Promise.all([
    Gallery.countDocuments({ mediaType: "image", isActive: true }),
    Gallery.countDocuments({ mediaType: "video", isActive: true }),
    Gallery.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
  ]);

  res.status(200).json(
    new ApiResponse(200, {
      totalImages,
      totalVideos,
      totalMedia: totalImages + totalVideos,
      categoryStats,
    }, "Gallery statistics retrieved successfully.")
  );
});
