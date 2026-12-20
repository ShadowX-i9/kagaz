import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), "");
    const url = env.AMPLIFY_BACKEND_URL || env.VITE_AMPLIFY_BACKEND_URL || "";
    const key =
        env.AMPLIFY_BACKEND_PUBLISHABLE_KEY ||
        env.VITE_AMPLIFY_BACKEND_PUBLISHABLE_KEY ||
        "";

    return {
        plugins: [react()],
        define: {
            __BACKEND_URL__: JSON.stringify(url),
            __BACKEND_KEY__: JSON.stringify(key),
        },
    };
});
