import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

export async function callTool(name, args, expectedError) {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: ["--import", "./test/fixtures/maxcluster-api.js", "dist/index.js"],
    env: { MAXCLUSTER_PAT: "0|" + "x".repeat(40) },
    stderr: "pipe",
  });
  let trace = "";
  transport.stderr.setEncoding("utf8").on("data", (chunk) => {
    trace += chunk;
  });

  const client = new Client({ name: "offline-test", version: "1.0.0" });
  try {
    await client.connect(transport);
    const call = client.callTool({ name, arguments: args });
    if (expectedError) {
      await assert.rejects(call, expectedError);
    } else {
      const result = await call;
      assert.ok(!result.isError, result.content[0]?.text);
    }
  } finally {
    await client.close();
  }

  return trace.split("\n").filter((line) => line.startsWith("HTTP "));
}
