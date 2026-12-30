import { sendError } from "../utils/response.js";

const errorMiddleware = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";
  let errors = err.errors || null;

  // Handle Zod validation errors
  if (err.name === "ZodError" || err.issues) {
    statusCode = 400;
    message = "Validation Error";
    const zodIssues = err.issues || err.errors || [];
    errors = zodIssues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
  }

  // Handle Prisma known request errors
  if (err.code && typeof err.code === "string" && err.code.startsWith("P")) {
    statusCode = err.code === "P2025" ? 404 : 400;
    if (err.code === "P2002") {
      message = "A record with this unique value already exists";
    } else if (err.code === "P2025") {
      message = "Requested record not found";
    } else {
      message = err.message || "Database Error";
    }
  }

  if (statusCode === 500) {
    console.error("[Internal Server Error]:", err);
  }

  return sendError(res, message, statusCode, errors);
};

export default errorMiddleware;
