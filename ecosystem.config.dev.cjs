module.exports = {
  apps: [
    {
      name: 'activbook-flipbook',
      script: 'npx',
      args: 'wrangler pages dev --compatibility-date=2023-05-18 --compatibility-flag=nodejs_compat ./dist --ip 0.0.0.0 --port 3000',
      env: {
        NODE_ENV: 'development',
        PORT: 3000
      },
      watch: false,
      instances: 1,
      exec_mode: 'fork'
    }
  ]
}