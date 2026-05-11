require("dotenv").config();
const express = require("express");
const cors = require("cors");
const sql = require("mssql");
const swaggerUi = require("swagger-ui-express");
const swaggerJSDoc = require("swagger-jsdoc");

const app = express();
app.use(cors());
app.use(express.json());

const normalizedSqlServer = (process.env.SQL_SERVER || "")
  .replace(/^tcp:/i, "")
  .trim();

const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: "3.0.0",
    info: { title: "Orders API", version: "1.0.0" }
  },
  apis: []
});

app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

const dbConfig = {
  server: normalizedSqlServer,
  database: process.env.SQL_DATABASE,
  user: process.env.SQL_USER,
  password: process.env.SQL_PASSWORD,
  port: Number(process.env.SQL_PORT || 1433),
  options: {
    encrypt: true,
    trustServerCertificate: false
  }
};

let pool;

async function initDb() {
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
}

app.get("/health", (_req, res) => res.json({ service: "orders", status: "ok" }));

app.get("/orders", async (_req, res) => {
  const result = await pool.request().query("SELECT * FROM Orders ORDER BY id DESC");
  res.json(result.recordset);
});

app.get("/orders/:id", async (req, res) => {
  const result = await pool
    .request()
    .input("id", sql.Int, Number(req.params.id))
    .query("SELECT * FROM Orders WHERE id = @id");
  const order = result.recordset[0];
  if (!order) return res.status(404).json({ error: "Not found" });
  res.json(order);
});

app.post("/orders", async (req, res) => {
  const { customerName, destination, status } = req.body;
  const result = await pool
    .request()
    .input("customerName", sql.NVarChar, customerName)
    .input("destination", sql.NVarChar, destination)
    .input("status", sql.NVarChar, status)
    .query(`
      INSERT INTO Orders (customerName, destination, status)
      OUTPUT INSERTED.*
      VALUES (@customerName, @destination, @status)
    `);
  res.status(201).json(result.recordset[0]);
});

app.put("/orders/:id", async (req, res) => {
  const { customerName, destination, status } = req.body;
  const result = await pool
    .request()
    .input("id", sql.Int, Number(req.params.id))
    .input("customerName", sql.NVarChar, customerName)
    .input("destination", sql.NVarChar, destination)
    .input("status", sql.NVarChar, status)
    .query(`
      UPDATE Orders
      SET customerName = @customerName, destination = @destination, status = @status
      OUTPUT INSERTED.*
      WHERE id = @id
    `);
  const order = result.recordset[0];
  if (!order) return res.status(404).json({ error: "Not found" });
  res.json(order);
});

app.delete("/orders/:id", async (req, res) => {
  const result = await pool
    .request()
    .input("id", sql.Int, Number(req.params.id))
    .query("DELETE FROM Orders WHERE id = @id");
  if (result.rowsAffected[0] === 0) {
    return res.status(404).json({ error: "Not found" });
  }
  res.status(204).send();
});

const { PORT = 4002 } = process.env;
initDb()
  .then(() => {
    app.listen(PORT, () => console.log(`Orders service running on ${PORT}`));
  })
  .catch((err) => {
    console.error("SQL init error:", err.message);
    process.exit(1);
  });
