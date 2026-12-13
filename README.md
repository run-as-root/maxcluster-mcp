# maxcluster MCP Server

<p>
  <picture>
    <source media="(prefers-reduced-motion: no-preference)" srcset="docs/images/maxcluster-hero.svg">
    <img src="docs/images/maxcluster-hero.png" alt="A list_clusters request travels from an MCP client to a maxcluster server rack" width="1280">
  </picture>
</p>

[![GitHub release](https://img.shields.io/github/v/release/run-as-root/maxcluster-mcp?label=GitHub)](https://github.com/run-as-root/maxcluster-mcp/releases/latest)
[![npm version](https://img.shields.io/npm/v/maxcluster-mcp-server)](https://www.npmjs.com/package/maxcluster-mcp-server)

Inspect [maxcluster](https://maxcluster.de/en) servers, check Redis usage or provision services for a Magento 2 shop. This [Model Context Protocol](https://modelcontextprotocol.io/) (MCP) server runs locally. It talks to your client over stdio and to the maxcluster API over HTTPS.

[Install](#install) · [Connect](#connect) · [Tools](#tools) · [Magento 2](docs/MAGENTO2_COMPLETE_GUIDE.md) · [Changelog](CHANGELOG.md)

## Install

Use Node.js 20+ with npm and Git. Build from source to include the [unreleased PHP, Apache and NGINX routing fix](CHANGELOG.md#unreleased).

```sh
git clone https://github.com/run-as-root/maxcluster-mcp.git "$HOME/maxcluster-mcp"
cd "$HOME/maxcluster-mcp"
npm ci
npm run build
```

<details>
<summary>Run the last GitHub release with npx</summary>

The [v2.1.0 release](https://github.com/run-as-root/maxcluster-mcp/releases/tag/v2.1.0) and [npm package](https://www.npmjs.com/package/maxcluster-mcp-server) (v2.0.0) predate the routing and command validation fixes. Avoid `intelligent_server_operation` on those versions because an unrecognized action can trigger an NGINX restart. To use v2.1.0, configure your client to launch the following command.

```sh
npx -y 'github:run-as-root/maxcluster-mcp#v2.1.0'
```

</details>

## Connect

Start your client with the maxcluster personal access token in `MAXCLUSTER_PAT`. Load it from your secret manager and keep it out of prompts and project files.

### Claude Code

Run these commands in the project where you want to use Claude Code.

```sh
claude mcp add --transport stdio maxcluster -- node "$HOME/maxcluster-mcp/dist/index.js"
claude mcp get maxcluster
```

### Codex

Add this to `~/.codex/config.toml`, replacing the path with the absolute path to your build.

```toml
[mcp_servers.maxcluster]
command = "node"
args = ["/absolute/path/to/maxcluster-mcp/dist/index.js"]
env_vars = ["MAXCLUSTER_PAT"]
```

### Other clients

For Claude Desktop and other clients that use `mcpServers`, see the [JSON example](examples/claude-desktop-config.json). If the app doesn't inherit your shell environment, use its secret settings or a launcher that loads the token from your keychain.

## First request

Ask your client for a read-only check.

> Use `list_clusters` to show the cluster IDs, names and labels I can access. Make no changes.

Choose a cluster ID from the result. For a service query, also supply the server character from the maxcluster Managed Center, such as `cache-a`.

> Use `redis_status` on `cache-a` in `C-1234`. Which instances are running, and how much memory is allocated to each?

Replace the example IDs with your own. [More examples](examples/usage-examples.md) show the exact MCP arguments.

## Tools

Your client lists the parameters for all 47 tools. Keep approval enabled for changes, especially restarts, database deletion and Redis flushes.

<details>
<summary>Inspect clusters and services (12 tools)</summary>

- **Cluster** · `list_clusters`, `server_info`
- **Web server** · `apache_status`
- **PHP** · `php_status`
- **MySQL / MariaDB** · `mysql_status`, `mysql_list_databases`
- **Redis** · `redis_status`
- **RabbitMQ** · `rabbitmq_status`
- **Elasticsearch** · `elasticsearch_status`
- **OpenSearch** · `opensearch_status`
- **Magento 2** · `magento_environment_check`
- **Local aliases** · `list_available_servers`

</details>

<details>
<summary>Create or change resources (35 tools)</summary>

- **Web server** · `nginx_reload`, `nginx_restart`, `apache_start`, `apache_reload`, `apache_restart`
- **PHP** · `php_reload`, `php_restart`, `php_install_version`, `php_uninstall_version`, `php_change_cli_version`, `php_change_composer_version`
- **MySQL / MariaDB** · `mysql_create_database`, `mysql_delete_database`, `mysql_restart`
- **Redis** · `redis_create_cache_instance`, `redis_create_session_instance`, `redis_create_fpc_instance`, `redis_start_instance`, `redis_stop_instance`, `redis_flush_instance`
- **RabbitMQ** · `rabbitmq_start`, `rabbitmq_stop`, `rabbitmq_create_vhost`, `rabbitmq_create_user`, `rabbitmq_setup_magento`
- **Elasticsearch** · `elasticsearch_create_instance`, `elasticsearch_start_instance`, `elasticsearch_stop_instance`, `elasticsearch_restart_instance`
- **OpenSearch** · `opensearch_create_instance`, `opensearch_start_instance`, `opensearch_stop_instance`, `opensearch_restart_instance`
- **Magento 2** · `magento_prepare_environment`
- **Local aliases** · `intelligent_server_operation`

</details>

### Using server aliases

Use `list_clusters` to discover your clusters. `list_available_servers` shows the [aliases configured in this build](src/config/server-mappings.ts). Check the cluster ID and server character behind an alias before using it.

`intelligent_server_operation` requires one action, one service and one exact alias. For example, if you configured `shop staging`, `reload nginx on shop staging` reloads NGINX. You can restart or reload NGINX, PHP and Apache, or start Apache. The server ignores case and extra whitespace. It rejects incomplete commands such as `restart shop staging`, unknown or ambiguous aliases and requests for multiple operations before contacting maxcluster.

## Magento 2

Start with `magento_environment_check` to query service status. On an existing cluster, `magento_prepare_environment` creates a database, three Redis instances, a RabbitMQ user and vhost, and an OpenSearch or Elasticsearch instance.

The result includes credentials and suggested `app/etc/env.php` settings. Review the hosts and ports before merging them into your configuration. If a step fails, earlier resources remain in place. See the [Magento 2 guide](docs/MAGENTO2_COMPLETE_GUIDE.md) before retrying.

## Development

Run `npm test` to compile the server and exercise the [web service tools](test/web-services.test.js) and [alias commands](test/intelligent-operations.test.js) over stdio with a mock API. The tests run offline without a maxcluster account. [CI](.github/workflows/ci.yml) also checks that the committed `dist/` matches the TypeScript build.

The [tool definitions and handlers](src/index.ts) share a single stdio server. Use `npm run watch` to restart it when source files change.

[MIT license](LICENSE) · [Report an issue](https://github.com/run-as-root/maxcluster-mcp/issues)
