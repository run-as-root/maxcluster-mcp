import { McpError, ErrorCode } from "@modelcontextprotocol/sdk/types.js";
import {
  findServerMapping,
  normalizeServerName,
} from "../config/server-mappings.js";
import type { ServerMapping } from "../config/server-mappings.js";

const operations = [
  "nginx_restart",
  "nginx_reload",
  "php_restart",
  "php_reload",
  "apache_restart",
  "apache_reload",
  "apache_start",
] as const;

export interface IntelligentServerRequest {
  serverName: string;
  operation: (typeof operations)[number];
  personalAccessToken?: string;
}

export interface ResolvedServerOperation {
  clusterId: string;
  serverCharacter: string;
  operation: IntelligentServerRequest["operation"];
  personalAccessToken?: string | undefined;
  originalServerName: string;
  resolvedMapping: ServerMapping;
  clusterDetails?: {
    id: number;
    name: string;
    status: string;
  };
}

// Accept either "reload nginx" or "nginx reload" at the start. The entire
// remainder after an optional "on" must match one configured alias.
export function parseServerRequest(input: string): IntelligentServerRequest {
  const [first, second, ...target] = normalizeServerName(input).split(" ");
  const operation = operations.find(
    (name) => name === `${second}_${first}` || name === `${first}_${second}`,
  );

  if (target[0] === "on") target.shift();
  if (!operation || target.length === 0) {
    throw new McpError(
      ErrorCode.InvalidParams,
      'Specify one action, service and alias, e.g. "reload nginx on shop staging".',
    );
  }

  return { serverName: target.join(" "), operation };
}

/**
 * Resolve server name to cluster configuration
 */
export function resolveServerOperation(
  request: IntelligentServerRequest,
): ResolvedServerOperation {
  const mapping = findServerMapping(request.serverName);

  if (!mapping) {
    throw new McpError(
      ErrorCode.InvalidParams,
      "Specify one exact server alias from list_available_servers.",
    );
  }

  return {
    clusterId: mapping.clusterId,
    serverCharacter: mapping.serverCharacter,
    operation: request.operation,
    personalAccessToken: request.personalAccessToken,
    originalServerName: request.serverName,
    resolvedMapping: mapping,
  };
}

/**
 * Generate human-readable confirmation message
 */
export function generateConfirmationMessage(
  resolved: ResolvedServerOperation,
): string {
  const actionMap = {
    nginx_restart: "restarting NGINX",
    nginx_reload: "reloading NGINX configuration",
    php_restart: "restarting PHP-FPM",
    php_reload: "reloading PHP-FPM configuration",
    apache_restart: "restarting Apache",
    apache_reload: "reloading Apache configuration",
    apache_start: "starting Apache",
  };

  const action = actionMap[resolved.operation];
  const description =
    resolved.resolvedMapping.description || resolved.originalServerName;

  const clusterInfo = resolved.clusterDetails
    ? ` - ${resolved.clusterDetails.name} (${resolved.clusterDetails.status})`
    : "";

  return `${action} on ${description} (${resolved.clusterId}/${resolved.serverCharacter}${clusterInfo})`;
}

/**
 * Extract server name from various input formats
 */
export function extractServerName(input: string): string {
  // Common patterns to clean up
  const patterns = [
    /^(restart|reload|start|stop)\s+/i, // Remove action at start
    /\s+(server|nginx|php)$/i, // Remove service at end
    /\s+(restart|reload|start|stop)$/i, // Remove action at end
  ];

  let cleaned = input.trim();

  for (const pattern of patterns) {
    cleaned = cleaned.replace(pattern, "").trim();
  }

  return cleaned;
}

/**
 * Validate that the resolved operation has all required parameters
 */
export function validateResolvedOperation(
  resolved: ResolvedServerOperation,
): void {
  if (!resolved.clusterId) {
    throw new McpError(ErrorCode.InvalidParams, "Cluster ID is required");
  }

  if (!resolved.serverCharacter) {
    throw new McpError(ErrorCode.InvalidParams, "Server character is required");
  }

  if (!resolved.operation) {
    throw new McpError(ErrorCode.InvalidParams, "Operation is required");
  }

  // Validate cluster ID format
  if (!/^[Cc]-\d+$/.test(resolved.clusterId)) {
    throw new McpError(ErrorCode.InvalidParams, "Invalid cluster ID format");
  }

  // Validate server character format
  if (
    !/^(srv|db|cache|search|queue|storage)-[a-h]$/.test(
      resolved.serverCharacter,
    )
  ) {
    throw new McpError(
      ErrorCode.InvalidParams,
      "Invalid server character format",
    );
  }

  // Validate that cluster details exist if provided
  if (resolved.clusterDetails && !resolved.clusterDetails.id) {
    throw new McpError(
      ErrorCode.InvalidParams,
      "Invalid cluster details - cluster ID is missing",
    );
  }
}
