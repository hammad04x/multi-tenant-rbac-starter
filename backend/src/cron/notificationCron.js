import cron from "node-cron";

// Runs daily at 9:00 AM IST
cron.schedule(
  "0 9 * * *",
  async () => {
    try {
      console.log("[Cron:Notification] Daily check-in reminder job executed.");
    } catch (err) {
      console.error("[Cron:Notification] Error:", err.message);
    }
  },
  { timezone: "Asia/Kolkata" }
);
