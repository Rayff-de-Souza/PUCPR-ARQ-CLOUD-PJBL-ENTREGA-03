const { sql } = require("../../../infrastructure/database/sqlConnection");

function createOrderRepository(pool) {
  return {
    async list() {
      const result = await pool.request().query("SELECT * FROM Orders ORDER BY id DESC");
      return result.recordset;
    },

    async findById(id) {
      const result = await pool
        .request()
        .input("id", sql.Int, Number(id))
        .query("SELECT * FROM Orders WHERE id = @id");
      return result.recordset[0];
    },

    async create(order) {
      const result = await pool
        .request()
        .input("customerName", sql.NVarChar, order.customerName)
        .input("destination", sql.NVarChar, order.destination)
        .input("status", sql.NVarChar, order.status)
        .query(`
          INSERT INTO Orders (customerName, destination, status)
          OUTPUT INSERTED.*
          VALUES (@customerName, @destination, @status)
        `);
      return result.recordset[0];
    },

    async update(id, order) {
      const result = await pool
        .request()
        .input("id", sql.Int, Number(id))
        .input("customerName", sql.NVarChar, order.customerName)
        .input("destination", sql.NVarChar, order.destination)
        .input("status", sql.NVarChar, order.status)
        .query(`
          UPDATE Orders
          SET customerName = @customerName, destination = @destination, status = @status
          OUTPUT INSERTED.*
          WHERE id = @id
        `);
      return result.recordset[0];
    },

    async delete(id) {
      const result = await pool
        .request()
        .input("id", sql.Int, Number(id))
        .query("DELETE FROM Orders WHERE id = @id");
      return result.rowsAffected[0] > 0;
    }
  };
}

module.exports = { createOrderRepository };
