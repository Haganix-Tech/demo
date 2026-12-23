export const isAdminDemoMode =
  import.meta.env.DEV && import.meta.env["VITE_ADMIN_DEMO_MODE"] !== "false";
