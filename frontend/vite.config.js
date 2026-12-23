import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

function getApiBaseUrl(env, command) {
    const apiBaseUrl = env.VITE_API_BASE_URL?.trim();

    if (command !== "build") {
        return apiBaseUrl || "/api/v1";
    }

    if (!apiBaseUrl) {
        throw new Error(
            "VITE_API_BASE_URL is required for production builds. " +
            "Set it to the HTTPS API base URL ending in /api/v1.",
        );
    }

    let parsedUrl;
    try {
        parsedUrl = new URL(apiBaseUrl);
    } catch {
        throw new Error("VITE_API_BASE_URL must be an absolute HTTPS URL.");
    }
    if (
        parsedUrl.protocol !== "https:" ||
        !parsedUrl.hostname ||
        ["localhost", "127.0.0.1", "::1"].includes(
            parsedUrl.hostname.toLowerCase(),
        ) ||
        parsedUrl.username ||
        parsedUrl.password ||
        parsedUrl.search ||
        parsedUrl.hash ||
        parsedUrl.pathname.replace(/\/+$/, "") !== "/api/v1"
    ) {
        throw new Error(
            "VITE_API_BASE_URL must be an HTTPS API URL ending in /api/v1, " +
            "without credentials, query parameters, or a fragment.",
        );
    }

    return apiBaseUrl.replace(/\/+$/, "");
}

export default defineConfig(({ command, mode }) => {
    const env = loadEnv(mode, process.cwd(), "");
    const apiBaseUrl = getApiBaseUrl(env, command);

    return {
        plugins: [react(), tailwindcss()],
        resolve: {
            alias: {
                "@": path.resolve(__dirname, "./src"),
            },
        },
        define: {
            "import.meta.env.VITE_API_BASE_URL": JSON.stringify(apiBaseUrl),
        },
        server: {
            proxy: {
                "/api": {
                    target: env.VITE_API_PROXY_TARGET || "http://localhost:8000",
                    changeOrigin: true,
                },
            },
        },
    };
});
