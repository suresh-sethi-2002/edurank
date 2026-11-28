module.exports = {
  apps: [
    {
      name: "study-odisha",
      script: "node_modules/next/dist/bin/next",
      args: "start --hostname 127.0.0.1 --port 3000",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "1G",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
        HOSTNAME: "127.0.0.1"
      }
    },
    {
      name: "study-odisha-dev",
      script: "node_modules/next/dist/bin/next",
      args: "dev --hostname 0.0.0.0 --port 3000",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "1G",
      env: {
        NODE_ENV: "development",
        PORT: 3000,
        HOSTNAME: "0.0.0.0"
      }
    }
  ]
};
