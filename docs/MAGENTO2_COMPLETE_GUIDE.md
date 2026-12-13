# Prepare a Magento 2 environment on maxcluster

Use these tools on an existing cluster at maxcluster. They provision backing services and return configuration for your Magento deployment. You still install and deploy the shop through your usual process.

[Connect your MCP client](../README.md#connect) and [find your cluster ID](../examples/usage-examples.md#find-a-cluster). The examples below show the `params` object for MCP `tools/call`. Replace the sample cluster ID and server characters with the values from your Managed Center.

## Check the environment

`magento_environment_check` queries MySQL, Redis, RabbitMQ, search, PHP and Apache without changing them.

```json
{
  "name": "magento_environment_check",
  "arguments": {
    "cluster_id": "C-1234",
    "web_server": "srv-a",
    "db_server": "db-a",
    "cache_server": "cache-a",
    "queue_server": "queue-a",
    "search_server": "search-a",
    "search_engine": "opensearch"
  }
}
```

A pass means the status request succeeded. Check the individual service results for running instances and available capacity. The web check queries Apache only. On an NGINX host, verify the active web server separately.

## Provision services

**This call creates resources and returns credentials.** Check the target cluster and existing resources before approving it. For a partially configured shop, use the [individual tools](../README.md#tools) for the missing services.

```json
{
  "name": "magento_prepare_environment",
  "arguments": {
    "cluster_id": "C-1234",
    "web_server": "srv-a",
    "db_server": "db-a",
    "cache_server": "cache-a",
    "queue_server": "queue-a",
    "search_server": "search-a",
    "search_engine": "opensearch",
    "environment_name": "Staging",
    "rabbitmq_vhost": "/shop-staging",
    "rabbitmq_user": "shop-staging",
    "search_heap_mb": 2048
  }
}
```

Choose `opensearch` or `elasticsearch` for `search_engine`. The search heap defaults to 2048 MB. Pick distinct RabbitMQ names when environments share a queue server. The defaults are `/magento` for the vhost and `magento` for the user.

| Resource | What the tool requests | How to verify |
| --- | --- | --- |
| MySQL or MariaDB | A database with generated credentials | `mysql_list_databases` |
| Redis | Separate instances for default cache (1 GiB), sessions (512 MiB with persistence) and full-page cache (1 GiB) | `redis_status` |
| RabbitMQ | A user, a virtual host and permissions | `rabbitmq_status` |
| Search | One instance of the selected engine | `opensearch_status` or `elasticsearch_status` |

## Review the generated configuration

1. Save generated credentials in your secret manager. Treat tool output and client history as sensitive.
2. Check the database hostname, Redis ports and RabbitMQ connection details. The suggested Redis and search hosts default to `127.0.0.1`. Replace them if the services run on another host.
3. Check that the selected search engine and Redis configuration match your Magento version. Merge the relevant sections into `app/etc/env.php`, preserving existing settings such as the encryption key.
4. Deploy the shop and verify database access, cache, sessions, queue consumers and catalog search from the application host.

## Recover from a partial failure

The tool creates resources in sequence and leaves completed steps in place if a later step fails. Check each service in the table before retrying. For example, if search creation fails after RabbitMQ setup, verify the database, Redis instances and vhost, then use `opensearch_create_instance` or `elasticsearch_create_instance` for the missing step.

See the [tool call examples](../examples/usage-examples.md) for individual service requests.
