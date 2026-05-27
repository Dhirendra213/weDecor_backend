import { v2 as cloudinary } from "cloudinary";

const connectCloudinary = () => {
  // CLOUDINARY_URL env var is auto-picked by the SDK
  // Format: cloudinary://API_KEY:API_SECRET@CLOUD_NAME
  cloudinary.config({
    secure: true,
  });

  console.log("✅ Cloudinary configured");
};

export { cloudinary };
export default connectCloudinary;
