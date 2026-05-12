const { createApp } = require("./app");
const { env } = require("./config/env");
const { connectMongo } = require("./infrastructure/database/mongooseConnection");

connectMongo(env.mongodbUri)
  .then(() => {
    const app = createApp();
    app.listen(env.port, () => {
      console.log(`Products service running on port ${env.port}`);
    });
  })
  .catch((err) => {
    console.error("Mongo connection error:", err.message);
    process.exit(1);
  });
