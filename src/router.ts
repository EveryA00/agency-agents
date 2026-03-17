import * as fs from "fs";
import * as path from "path";
import * as os from "os";

const TASKS_DIR = path.join(os.homedir(), "EveryStack", "tasks");

const VALID_AGENTS = [
  "planner",
  "frontend",
  "backend",
  "qa",
  "designer",
  "devops",
  "mobile",
  "fullstack",
];

function detectAgent(message: string): string | null {
  const match = message.match(/^@(\w+)\s+/i);
  if (!match) return null;
  const agent = match[1]!.toLowerCase();
  return VALID_AGENTS.includes(agent) ? agent : null;
}

export function routeTask(message: string): string {
  const agent = detectAgent(message);

  if (!agent) {
    return (
      `Unknown agent. Use one of: ${VALID_AGENTS.map((a) => `@${a}`).join(", ")}\n` +
      `Example: @frontend Build a landing page for Acme Corp`
    );
  }

  const task = message.replace(/^@\w+\s*/i, "").trim();
  const id = `task-${Date.now()}`;
  const now = new Date().toISOString();

  const content = `---
id: ${id}
title: ${task.slice(0, 80)}
status: backlog
agent: ${agent}
created_at: ${now}
updated_at: ${now}
---

${task}
`;

  if (!fs.existsSync(TASKS_DIR)) {
    fs.mkdirSync(TASKS_DIR, { recursive: true });
  }

  const filePath = path.join(TASKS_DIR, `${id}.md`);
  fs.writeFileSync(filePath, content);

  return `Task created for *${agent}* agent:\n> ${task.slice(0, 100)}`;
}
