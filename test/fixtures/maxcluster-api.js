import axios from "axios";
import { SERVER_MAPPINGS } from "../../dist/config/server-mappings.js";

const staging = { clusterId: "C-1234", serverCharacter: "srv-a" };
const production = { clusterId: "C-5678", serverCharacter: "srv-b" };
Object.assign(SERVER_MAPPINGS, {
  "shop staging": staging,
  "shop prod": production,
  // These two aliases collide after case and whitespace normalization.
  "shop qa": staging,
  "Shop  QA": production,
});

// Preload this adapter in the server process. Every request stays in memory.
// Keep the request trace on stderr so stdout carries only MCP messages.
axios.defaults.adapter = async (config) => {
  const url = axios.getUri(config);
  const { pathname } = new URL(url);
  console.error(`HTTP ${config.method.toUpperCase()} ${url}${config.data ? " " + config.data : ""}`);

  let data = {};
  if (pathname.endsWith("/clusters")) {
    data = [{ id: 1234, name: "shop", label: "Staging" }];
  } else if (pathname.endsWith("/servers")) {
    data = [
      { id: 41, character: { name: "srv-b" } },
      { id: 42, character: { name: "srv-a" } },
    ];
  } else if (pathname.endsWith("/managed/php")) {
    data = { versions: { cli: "8.4" } };
  } else if (pathname.endsWith("/managed/apache")) {
    data = { status: [{ version: "2.4" }] };
  } else if (pathname.endsWith("/managed/webserver")) {
    const activeWebserver = pathname.includes("/servers/42/") ? "nginx" : "apache";
    data = { status: [{ instances: [{ properties: { activeWebserver } }] }] };
  }

  return { data: { data }, status: 200, statusText: "OK", headers: {}, config };
};
