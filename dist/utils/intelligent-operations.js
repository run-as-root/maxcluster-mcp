import { McpError, ErrorCode } from "@modelcontextprotocol/sdk/types.js";
import { findServerMapping, normalizeServerName, } from "../config/server-mappings.js";
const operations = [
    "nginx_restart",
    "nginx_reload",
    "php_restart",
    "php_reload",
    "apache_restart",
    "apache_reload",
    "apache_start",
];
export function parseServerRequest(input) {
    const [first, second, ...target] = normalizeServerName(input).split(" ");
    const operation = operations.find((name) => name === `${second}_${first}` || name === `${first}_${second}`);
    if (target[0] === "on")
        target.shift();
    if (!operation || target.length === 0) {
        throw new McpError(ErrorCode.InvalidParams, 'Specify one action, service and alias, e.g. "reload nginx on shop staging".');
    }
    return { serverName: target.join(" "), operation };
}
export function resolveServerOperation(request) {
    const mapping = findServerMapping(request.serverName);
    if (!mapping) {
        throw new McpError(ErrorCode.InvalidParams, "Specify one exact server alias from list_available_servers.");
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
export function generateConfirmationMessage(resolved) {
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
    const description = resolved.resolvedMapping.description || resolved.originalServerName;
    const clusterInfo = resolved.clusterDetails
        ? ` - ${resolved.clusterDetails.name} (${resolved.clusterDetails.status})`
        : "";
    return `${action} on ${description} (${resolved.clusterId}/${resolved.serverCharacter}${clusterInfo})`;
}
export function extractServerName(input) {
    const patterns = [
        /^(restart|reload|start|stop)\s+/i,
        /\s+(server|nginx|php)$/i,
        /\s+(restart|reload|start|stop)$/i,
    ];
    let cleaned = input.trim();
    for (const pattern of patterns) {
        cleaned = cleaned.replace(pattern, "").trim();
    }
    return cleaned;
}
export function validateResolvedOperation(resolved) {
    if (!resolved.clusterId) {
        throw new McpError(ErrorCode.InvalidParams, "Cluster ID is required");
    }
    if (!resolved.serverCharacter) {
        throw new McpError(ErrorCode.InvalidParams, "Server character is required");
    }
    if (!resolved.operation) {
        throw new McpError(ErrorCode.InvalidParams, "Operation is required");
    }
    if (!/^[Cc]-\d+$/.test(resolved.clusterId)) {
        throw new McpError(ErrorCode.InvalidParams, "Invalid cluster ID format");
    }
    if (!/^(srv|db|cache|search|queue|storage)-[a-h]$/.test(resolved.serverCharacter)) {
        throw new McpError(ErrorCode.InvalidParams, "Invalid server character format");
    }
    if (resolved.clusterDetails && !resolved.clusterDetails.id) {
        throw new McpError(ErrorCode.InvalidParams, "Invalid cluster details - cluster ID is missing");
    }
}
//# sourceMappingURL=intelligent-operations.js.map