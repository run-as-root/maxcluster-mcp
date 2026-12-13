import assert from "node:assert/strict";
import test from "node:test";
import { ErrorCode } from "@modelcontextprotocol/sdk/types.js";
import { callTool } from "./fixtures/mcp-client.js";

const tool = "intelligent_server_operation";
const clusters = "https://app.maxcluster.de/api/v1/clusters";
const servers = `${clusters}/1234/servers`;
const managed = `${servers}/42/managed`;

for (const request of [
  "",
  "shop staging",
  "restart shop staging",
  "check status on shop staging",
  "start php on shop staging",
  "restart redis on shop staging",
  "do not restart nginx on shop staging",
  "restart nginx on shop staging unless busy",
  "restart nginx and reload php on shop staging",
  "restart nginx on shop staging and shop prod",
  "reload php on shop staging2",
  "reload php on shop qa",
  "reload nginx on",
  "reload nginx on constructor",
]) {
  test(`rejects ${JSON.stringify(request)} before contacting maxcluster`, async () => {
    const requests = await callTool(
      tool,
      { server_request: request },
      { code: ErrorCode.InvalidParams },
    );
    assert.deepEqual(requests, []);
  });
}

test("a known alias still requires access to the target cluster", async () => {
  const requests = await callTool(
    tool,
    { server_request: "reload nginx on shop prod" },
    /not found in available clusters/,
  );
  assert.deepEqual(requests, [`HTTP GET ${clusters}?per_page=100`]);
});

const cases = [
  ["restart nginx on shop staging", "nginx/actions/restart"],
  ["nginx reload shop staging", "nginx/actions/reload"],
  ["  PHP   Restart  ON  Shop   Staging  ", "php/actions/restart"],
  ["reload php shop staging", "php/actions/reload"],
  ["apache restart on shop staging", "apache/actions/restart"],
  ["reload apache on shop staging", "apache/actions/reload"],
  ["start apache on shop staging", "webserver/actions/switch"],
];

for (const [request, path] of cases) {
  test(`dispatches ${request.trim()} to the selected service`, async () => {
    const requests = await callTool(tool, { server_request: request });
    const expected = [
      `HTTP GET ${clusters}?per_page=100`,
      `HTTP GET ${servers}?per_page=20`,
    ];
    if (path === "webserver/actions/switch") {
      expected.push(`HTTP GET ${managed}/webserver`);
    }
    expected.push(`HTTP POST ${managed}/${path}`);
    assert.deepEqual(requests, expected);
  });
}
