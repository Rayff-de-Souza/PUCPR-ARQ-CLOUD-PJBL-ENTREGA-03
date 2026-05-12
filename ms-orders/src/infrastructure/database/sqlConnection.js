const sql = require("mssql");

let pool;

async function connectSql(dbConfig) {
  pool = await sql.connect(dbConfig);
  await pool.request().query(`
    IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Orders' AND xtype='U')
    CREATE TABLE Orders (
      id INT IDENTITY(1,1) PRIMARY KEY,
      customerName NVARCHAR(100) NOT NULL,
      destination NVARCHAR(255) NOT NULL,
      status NVARCHAR(50) NOT NULL
    )
  `);
  return pool;
}

function getSqlPool() {
  if (!pool) {
    throw new Error("SQL connection was not initialized");
  }

  return pool;
}

module.exports = { connectSql, getSqlPool, sql };
