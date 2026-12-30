import cloudinary from "../../config/cloudinary.js";
import { InternalServerError } from "./CustomError.js";

const ensureCloudinaryConfigured = () => {
  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    throw new InternalServerError("Cloudinary storage is not configured");
  }
};

export const uploadImageBuffer = (buffer, { folder = "hotelsuite", publicId } = {}) => {
  ensureCloudinaryConfigured();

  return new Promise((resolve, reject) => {
    const options = {
      folder,
      resource_type: "image",
      ...(publicId ? { public_id: publicId, overwrite: true } : {}),
    };

    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error || !result) {
        reject(new InternalServerError(error?.message || "Image upload failed"));
        return;
      }
      resolve({
        url: result.secure_url,
        publicId: result.public_id,
      });
    });

    stream.end(buffer);
  });
};

export const extractCloudinaryPublicId = (url) => {
  if (!url || typeof url !== "string" || !url.includes("res.cloudinary.com")) {
    return null;
  }
  try {
    const match = url.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.[a-z0-9]+)?(?:\?.*)?$/i);
    return match ? match[1] : null;
  } catch {
    return null;
  }
};

export const deleteCloudinaryImage = async (url) => {
  const publicId = extractCloudinaryPublicId(url);
  if (!publicId) return null;

  try {
    ensureCloudinaryConfigured();
    return await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.error("[Cloudinary] Delete failed:", err.message);
    return null;
  }
};
