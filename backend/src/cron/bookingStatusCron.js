import cron from "node-cron";

// Placeholder cron for future booking status automation
cron.schedule("0 * * * *", async () => {
  try {
    // Will update booking statuses once Booking table is added
  } catch (err) {
    console.error("[Cron:BookingStatus] Error:", err.message);
  }
});
