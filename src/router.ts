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
  "copywriter",
];

function detectAgent(message: string): string | null {
  const match = message.match(/^@(\w+)\s+/i);
  if (!match) return null;
  const agent = match[1]!.toLowerCase();
  return VALID_AGENTS.includes(agent) ? agent : null;
}

// Find the most recent task ID for a given agent
function findLatestTaskId(agent: string): string | null {
  if (!fs.existsSync(TASKS_DIR)) return null;
  const files = fs.readdirSync(TASKS_DIR)
    .filter((f) => f.endsWith(".md"))
    .sort()
    .reverse();

  for (const file of files) {
    const content = fs.readFileSync(path.join(TASKS_DIR, file), "utf8");
    const agentMatch = content.match(/^agent:\s*(.+)$/m);
    const idMatch = content.match(/^id:\s*(.+)$/m);
    if (agentMatch && agentMatch[1]!.trim() === agent && idMatch) {
      return idMatch[1]!.trim();
    }
  }
  return null;
}

export function routeTask(message: string): string {
  const agent = detectAgent(message);

  if (!agent) {
    return (
      `Unknown agent. Use one of: ${VALID_AGENTS.map((a) => `@${a}`).join(", ")}\n` +
      `Example: @frontend Build a landing page for Acme Corp\n` +
      `To chain tasks: @frontend Build page --after copywriter`
    );
  }

  // Extract --after <agent> if present
  const afterMatch = message.match(/--after\s+(\w+)/i);
  const afterAgent = afterMatch ? afterMatch[1]!.toLowerCase() : null;
  let dependsOn: string | null = null;

  if (afterAgent) {
    dependsOn = findLatestTaskId(afterAgent);
    if (!dependsOn) {
      return `Could not find a recent task for *${afterAgent}* to depend on.`;
    }
  }

  // Strip @agent prefix and --after flag from task description
  const task = message
    .replace(/^@\w+\s*/i, "")
    .replace(/--after\s+\w+/i, "")
    .trim();

  const id = `task-${Date.now()}`;
  const now = new Date().toISOString();

  const content = `---
id: ${id}
title: ${task.slice(0, 80)}
status: planning
agent: ${agent}${dependsOn ? `\ndepends_on: ${dependsOn}` : ""}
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

  const depMsg = dependsOn ? `\nWaiting for *${afterAgent}* task \`${dependsOn}\` to finish first.` : "";
  return `Task created for *${agent}* agent:\n> ${task.slice(0, 100)}${depMsg}`;
}
