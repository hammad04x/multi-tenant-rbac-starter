import multer from "multer";
import CustomError from "../utils/CustomError.js";
import { ALLOWED_IMAGE_TYPES, MAX_UPLOAD_SIZE_BYTES } from "../../config/storage.js";

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new CustomError("Unsupported file format. Only JPG, PNG, and WEBP are allowed.", 415),
      false
    );
  }
};

export const uploadSingle = (fieldName = "file") =>
  multer({
    storage,
    limits: { fileSize: MAX_UPLOAD_SIZE_BYTES },
    fileFilter,
  }).single(fieldName);

export const uploadMultiple = (fieldName = "files", maxCount = 10) =>
  multer({
    storage,
    limits: { fileSize: MAX_UPLOAD_SIZE_BYTES },
    fileFilter,
  }).array(fieldName, maxCount);
