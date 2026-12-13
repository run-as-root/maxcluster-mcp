export const SERVER_MAPPINGS = {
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
export function normalizeServerName(name) {
    return name.trim().toLowerCase().replace(/\s+/g, " ");
}
export function findServerMapping(serverName) {
    const name = normalizeServerName(serverName);
    const matches = Object.entries(SERVER_MAPPINGS).filter(([alias]) => normalizeServerName(alias) === name);
    return matches.length === 1 ? matches[0][1] : null;
}
export function getAvailableServers() {
    return Object.entries(SERVER_MAPPINGS).map(([name, mapping]) => ({
        name,
        mapping,
    }));
}
//# sourceMappingURL=server-mappings.js.map