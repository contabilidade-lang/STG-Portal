module.exports = {
  apps: [
    {
      name: 'stg-portal',
      script: 'server.cjs',
      cwd: '/home/user/webapp',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
        HOST: '0.0.0.0',
      },
      watch: false,
      instances: 1,
      exec_mode: 'fork',
    }
  ]
}
