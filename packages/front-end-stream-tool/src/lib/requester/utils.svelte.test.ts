import { expect, it } from "vitest";
import { getApiBaseUrlFront, getApiBaseUrlSSR } from "./utils";

it("uses the configured backend port for browser and server requests", () => {
	const port = process.env.BACKEND_PORT ?? "3000";
	expect(getApiBaseUrlFront()).toBe(`http://${window.location.hostname}:${port}/api`);
	expect(getApiBaseUrlSSR()).toBe(`http://localhost:${port}/api`);
});
