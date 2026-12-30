import express from "express";
import { sendSuccess } from "../../common/utils/response.js";

const router = express.Router();

router.get("/", (req, res) => {
  return sendSuccess(
    res,
    { status: "ok", timestamp: new Date().toISOString() },
    "HotelSuite Backend is healthy"
  );
});

export default router;
