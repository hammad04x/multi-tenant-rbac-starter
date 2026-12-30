process.env.TZ = "Asia/Kolkata";
import "dotenv/config";
import app from "./app.js";

// Initialize cron jobs
import "./src/cron/bookingStatusCron.js";
import "./src/cron/notificationCron.js";

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  const startTime = new Date().toISOString().replace("T", " ").substring(0, 19);
  console.log(`[${startTime}] HotelSuite Backend running on port ${PORT}`);
});
