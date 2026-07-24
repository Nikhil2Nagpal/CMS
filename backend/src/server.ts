import { createApp } from "./app";
import { config } from "./config/env";

const app = createApp();

app.listen(config.port, () => {
  console.log(`Lumina CMS API listening on http://localhost:${config.port}`);
});
