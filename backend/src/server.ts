import "dotenv/config";
import { app } from "./app";
import { startReminderScheduler } from "./jobs/reminder-job";

const port = Number(process.env.PORT ?? 5050);

app.listen(port, () => {
  console.log(`Backend running on http://localhost:${port}`);
  startReminderScheduler();
});
