import { defineNitroConfig } from "nitro/config";

export default defineNitroConfig({
  // Keep runtime helpers such as tslib in the server bundle. The deployed
  // function must work without a separately traced node_modules directory.
  noExternals: true,
});
