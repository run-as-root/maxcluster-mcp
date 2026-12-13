import assert from "node:assert/strict";
import test from "node:test";
import { callTool } from "./fixtures/mcp-client.js";

const servers = "https://app.maxcluster.de/api/v1/clusters/1234/servers";
const managed = `${servers}/42/managed`;

const cases = [
  ["nginx_restart", "POST", "nginx/actions/restart"],
  ["nginx_reload", "POST", "nginx/actions/reload"],
  ["php_restart", "POST", "php/actions/restart"],
  ["php_reload", "POST", "php/actions/reload"],
  ["php_status", "GET", "php"],
  ["php_install_version", "POST", "php/actions/install_version", "8.4"],
  ["php_uninstall_version", "POST", "php/actions/uninstall_version", "8.3"],
  ["php_change_cli_version", "POST", "php/actions/change_cli", "8.4"],
  ["php_change_composer_version", "POST", "php/actions/change_composer", "2.8"],
  ["apache_restart", "POST", "apache/actions/restart"],
  ["apache_reload", "POST", "apache/actions/reload"],
  ["apache_status", "GET", "apache"],
];

for (const [name, method, path, version] of cases) {
  test(`${name} uses the resolved server and a single API version`, async () => {
    const args = { cluster_id: "C-1234", server_character: "srv-a" };
    if (version) args.version = version;
    const body = version ? " " + JSON.stringify({ version }) : "";
    assert.deepEqual(await callTool(name, args), [
      `HTTP GET ${servers}?per_page=20`,
      `HTTP ${method} ${managed}/${path}${body}`,
    ]);
  });
}

test("apache_start switches from NGINX on the selected server", async () => {
  const requests = await callTool("apache_start", {
    cluster_id: "c-1234",
    server_character: "srv-a",
  });
  assert.deepEqual(requests, [
    `HTTP GET ${servers}?per_page=20`,
    `HTTP GET ${managed}/webserver`,
    `HTTP POST ${managed}/webserver/actions/switch`,
  ]);
});

test("apache_start leaves an active Apache server alone", async () => {
  const requests = await callTool("apache_start", {
    cluster_id: "C-1234",
    server_character: "srv-b",
  });
  assert.deepEqual(requests, [
    `HTTP GET ${servers}?per_page=20`,
    `HTTP GET ${servers}/41/managed/webserver`,
  ]);
});

test("a malformed cluster ID never reaches the API", async () => {
  const requests = await callTool(
    "nginx_restart",
    { cluster_id: "C-1234-invalid", server_character: "srv-a" },
    /Invalid cluster ID/,
  );
  assert.deepEqual(requests, []);
});

test("a missing server stops the operation after lookup", async () => {
  const requests = await callTool(
    "php_restart",
    { cluster_id: "C-1234", server_character: "srv-c" },
    /Server not found/,
  );
  assert.deepEqual(requests, [`HTTP GET ${servers}?per_page=20`]);
});
