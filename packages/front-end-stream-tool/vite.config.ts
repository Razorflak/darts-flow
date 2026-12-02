import tailwindcss from "@tailwindcss/vite";
import { svelteTesting } from "@testing-library/svelte/vite";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig, searchForWorkspaceRoot } from "vite";

const frontendPort = Number(process.env.FRONTEND_PORT ?? 5173);
const backendPort = Number(process.env.BACKEND_PORT ?? 3000);
for (const [name, port] of Object.entries({
	FRONTEND_PORT: frontendPort,
	BACKEND_PORT: backendPort
})) {
	if (!Number.isInteger(port) || port < 1 || port > 65535) {
		throw new Error(`${name} doit être un entier entre 1 et 65535.`);
	}
}

export default defineConfig({
	plugins: [sveltekit(), tailwindcss()],
	define: {
		"import.meta.env.VITE_BACKEND_PORT": JSON.stringify(backendPort)
	},
	server: {
		port: frontendPort,
		strictPort: true,
		fs: {
			allow: [
				// search up for workspace root
				searchForWorkspaceRoot(process.cwd()),
				// your custom rules
				"/static/font/"
			]
		}
	},
	preview: {
		port: frontendPort,
		strictPort: true
	},
	test: {
		workspace: [
			{
				extends: "./vite.config.ts",
				plugins: [svelteTesting()],

				test: {
					name: "client",
					environment: "jsdom",
					clearMocks: true,
					include: ["src/**/*.svelte.{test,spec}.{js,ts}"],
					exclude: ["src/lib/server/**"],
					setupFiles: ["./vitest-setup-client.ts"]
				}
			},
			{
				extends: "./vite.config.ts",

				test: {
					name: "server",
					environment: "node",
					include: ["src/**/*.{test,spec}.{js,ts}"],
					exclude: ["src/**/*.svelte.{test,spec}.{js,ts}"]
				}
			}
		]
	}
});
