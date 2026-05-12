const { createApp } = require("./app");
const { env } = require("./config/env");
const { connectSql } = require("./infrastructure/database/sqlConnection");

connectSql(env.sql)
  .then((sqlPool) => {
    const app = createApp({ sqlPool });
    app.listen(env.port, () => {
      console.log(`Orders service running on ${env.port}`);
    });
  })
  .catch((err) => {
    console.error("SQL init error:", err.message);
    process.exit(1);
  });
