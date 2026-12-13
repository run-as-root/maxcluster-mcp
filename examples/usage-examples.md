# maxcluster MCP examples

[Connect your client](../README.md#connect) and supply `MAXCLUSTER_PAT` through the server environment. Each JSON block is the `params` object for an MCP `tools/call` request. In a client with a tool picker, select the named tool and paste just the `arguments` object.

## Find a cluster

> List the clusters I can access. Show their names, labels and IDs.

```json
{
  "name": "list_clusters",
  "arguments": {}
}
```

Choose an ID from the result. Look up the server character in the maxcluster Managed Center. Replace `C-1234`, `srv-a` and the other sample values below with your own.

## Inspect a server

> Show the hostname, CPU, RAM and storage for the web server.

```json
{
  "name": "server_info",
  "arguments": {
    "cluster_id": "C-1234",
    "server_character": "srv-a"
  }
}
```

## Check PHP before a deployment

> Compare the default PHP CLI and PHP-FPM versions. List the installed versions and the default Composer version.

```json
{
  "name": "php_status",
  "arguments": {
    "cluster_id": "C-1234",
    "server_character": "srv-a"
  }
}
```

## Identify the Redis session store

> Show the instance descriptions, ports, memory limits and optimization profiles. Leave all keys untouched.

```json
{
  "name": "redis_status",
  "arguments": {
    "cluster_id": "C-1234",
    "server_character": "cache-a"
  }
}
```

Check the port against your application's session configuration before any maintenance. A flush clears the entire instance and can sign out customers.

## Create a single service

**This call creates resources.** If the shop already has a database, cache and search service, you can add just a RabbitMQ user and vhost. Confirm the target and use unique names. The response includes a password and an AMQP URL. Store them in your secret manager.

```json
{
  "name": "rabbitmq_setup_magento",
  "arguments": {
    "cluster_id": "C-1234",
    "server_character": "queue-a",
    "vhost_name": "/shop-staging",
    "username": "shop-staging"
  }
}
```

For a new environment, follow the [Magento 2 provisioning guide](../docs/MAGENTO2_COMPLETE_GUIDE.md). For individual operations, see the [tool reference](../README.md#tools).
