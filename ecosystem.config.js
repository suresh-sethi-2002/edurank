module.exports = {
  apps: [
    {
      name: "studyodisha",
      cwd: "/www/wwwroot/studyodisha",
      script: "npm",
      args: "start",
      env: {
        NODE_ENV: "production",
        PORT: 3000
      }
    }
  ]
};
