require("dotenv").config();

const normalizedSqlServer = (process.env.SQL_SERVER || "")
  .replace(/^tcp:/i, "")
  .trim();

const env = {
  port: process.env.PORT || 4002,
  sql: {
    server: normalizedSqlServer,
    database: process.env.SQL_DATABASE,
    user: process.env.SQL_USER,
    password: process.env.SQL_PASSWORD,
    port: Number(process.env.SQL_PORT || 1433),
    options: {
      encrypt: true,
      trustServerCertificate: false
    }
  }
};

module.exports = { env };
