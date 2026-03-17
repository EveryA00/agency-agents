import { query, Options, SDKResultMessage } from "@anthropic-ai/claude-agent-sdk";

export async function runFrontendAgent(task: string): Promise<string> {
  const options: Options = {
    allowedTools: ["Read", "Write", "Edit", "Bash"],
    permissionMode: "acceptEdits",
    systemPrompt: `You are an expert front-end developer at a digital marketing agency.
Your job is to build landing pages, websites, and UI components for clients.
You write clean HTML, CSS, and JavaScript. You push your work to GitHub when done.
Always confirm what you built at the end.`,
    mcpServers: {
      github: {
        type: "http",
        url: "https://api.githubcopilot.com/mcp/",
      },
    },
  };

  let result = "";

  for await (const message of query({ prompt: task, options })) {
    if (message.type === "result" && message.subtype === "success") {
      result = (message as SDKResultMessage & { result: string }).result;
    }
  }

  return result;
}
