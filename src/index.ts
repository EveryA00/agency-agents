import { App } from "@slack/bolt";
import * as dotenv from "dotenv";
import { routeTask } from "./router";

dotenv.config();

const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET ?? "",
  socketMode: true,
  appToken: process.env.SLACK_APP_TOKEN ?? "",
});

// Listen for messages that start with a valid @agent mention
app.message(/^@\w+\s+.+/i, async ({ message, say }) => {
  if (message.subtype) return;

  const text = (message as any).text as string;

  try {
    const result = routeTask(text);
    await say(result);
  } catch (err) {
    await say(`❌ Error creating task: ${(err as Error).message}`);
  }
});

(async () => {
  await app.start();
  console.log("⚡ Agency Slack bot is running — post @agent tasks to create EveryStack tasks");
})();
