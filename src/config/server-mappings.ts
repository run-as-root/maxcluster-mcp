/**
 * Server mappings configuration
 * Maps friendly server names to their cluster IDs and server characters
 */

export interface ServerMapping {
  clusterId: string;
  serverCharacter: string;
  description?: string;
}

export interface ServerMappings {
  [serverName: string]: ServerMapping;
}

/**
 * Default server mappings
 * Add your server mappings here following the pattern below
 */
export const SERVER_MAPPINGS: ServerMappings = {
  // PromoCell server configurations based on available clusters
  "promocell staging": {
    clusterId: "C-2873",
    serverCharacter: "srv-a",
    description: "PromoCell - Stage",
  },
  "promocell staging server": {
    clusterId: "C-2873",
    serverCharacter: "srv-a",
    description: "PromoCell - Stage",
  },
  "promocell production": {
    clusterId: "C-2205",
    serverCharacter: "srv-a",
    description: "PromoCell - Production",
  },
  "promocell prod": {
    clusterId: "C-2205",
    serverCharacter: "srv-a",
    description: "PromoCell - Production",
  },
};

export function normalizeServerName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

// Never choose a target by substring or by mapping order.
export function findServerMapping(serverName: string): ServerMapping | null {
  const name = normalizeServerName(serverName);
  const matches = Object.entries(SERVER_MAPPINGS).filter(
    ([alias]) => normalizeServerName(alias) === name,
  );
  return matches.length === 1 ? matches[0][1] : null;
}

/**
 * Get all available server mappings for display
 */
export function getAvailableServers(): Array<{
  name: string;
  mapping: ServerMapping;
}> {
  return Object.entries(SERVER_MAPPINGS).map(([name, mapping]) => ({
    name,
    mapping,
  }));
}
