/**
 * PM2 Process Manager Configuration for Aeromax Engineering
 * Usage:
 *   pm2 start ecosystem.config.cjs --env production
 *   pm2 reload ecosystem.config.cjs --env production
 *   pm2 save
 */
module.exports = {
  apps: [
    {
      name: "aeromax",
      script: "node_modules/next/dist/bin/next",
      // Bind strictly to loopback so public traffic must pass through Nginx
      args: "start -p 3000 -H 127.0.0.1",
      cwd: __dirname,
      // Single instance keeps in-memory rate-limiters (lib/rate-limit.ts) and fallback store consistent
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "750M",
      kill_timeout: 5000,
      listen_timeout: 10000,
      env_production: {
        NODE_ENV: "production",
        PORT: 3000,
        HOSTNAME: "127.0.0.1",
      },
      error_file: "./logs/pm2-error.log",
      out_file: "./logs/pm2-out.log",
      merge_logs: true,
      time: true,
    },
  ],
};
