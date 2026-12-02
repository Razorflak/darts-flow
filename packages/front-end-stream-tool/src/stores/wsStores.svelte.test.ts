import { afterEach, expect, it, vi } from "vitest";
import { createWebSocket } from "$lib/ws";
import { closeWebSocket, initWebSocket } from "./wsStores.svelte";

vi.mock("$lib/ws", () => ({
	createWebSocket: vi.fn(() => ({ send: vi.fn(), close: vi.fn() }))
}));

afterEach(closeWebSocket);

it("includes the current screen in the WebSocket connection URL", () => {
	window.history.replaceState(null, "", "/stream/obs/blank?test=1");
	initWebSocket();
	const { url } = vi.mocked(createWebSocket).mock.calls[0][0];
	expect(new URL(url).searchParams.get("screen")).toBe(window.location.href);
	expect(new URL(url).pathname).toBe("/api/ws");
	expect(new URL(url).port).toBe(process.env.BACKEND_PORT ?? "3000");
});
