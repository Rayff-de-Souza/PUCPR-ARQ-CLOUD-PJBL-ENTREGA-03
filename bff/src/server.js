const { createApp } = require("./app");
const { env } = require("./config/env");

const app = createApp(env);

app.listen(env.port, () => {
  console.log(`BFF running on port ${env.port}`);
});
