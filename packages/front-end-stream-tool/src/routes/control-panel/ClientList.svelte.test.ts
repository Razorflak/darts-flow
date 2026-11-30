import { cleanup, render, screen } from "@testing-library/svelte";
import { createRawSnippet, tick } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ADMIN_COMMANDS, UPDATE_COMMANDS, type Client } from "@dartsFlow/shared-ws";
import { page } from "$app/state";
import { goto } from "$app/navigation";
import { wsMessage } from "$stores/wsStores.svelte";
import { isOverlayDisplayScreen } from "$lib/overlayDisplayRoutes";
import ClientList from "./ClientList.svelte";
import Layout from "../+layout.svelte";

vi.mock("$app/state", () => ({
	page: { url: new URL("http://localhost:5173/stream/control-overlay-display") }
}));
vi.mock("$app/navigation", () => ({ goto: vi.fn() }));
vi.mock("$stores/wsStores.svelte", async () => {
	const { writable } = await import("svelte/store");
	return {
		wsMessage: writable(null),
		onWsConnect: writable(0),
		getWebSocket: () => null,
		sendCurrentScreen: vi.fn()
	};
});

const client = (id: string, path: string) =>
	({ id, ip: "127.0.0.1", screen: `http://localhost:5173${path}` }) as Client;

beforeEach(() => {
	page.url = new URL("http://localhost:5173/stream/control-overlay-display");
	wsMessage.set(null);
});
afterEach(cleanup);

describe("overlay screen control", () => {
	it.each([
		["/stream", false],
		["/stream/obs/blank", true],
		["/control-panel", false],
		["/match/123", false],
		["/streaming", false],
		["/stream/obs-other", false],
		["/stream/display/obs/blank", false],
		["/stream/cam-control", false],
		["/stream/control-overlay-display", false],
		["/stream/control-overlay-display/", false]
	])("allows %s: %s", (path, allowed) => {
		expect(isOverlayDisplayScreen(path)).toBe(allowed);
	});

	it("lists display screens and removes a selected screen when it leaves display", async () => {
		render(ClientList, { displayOnly: true, excludeCurrentScreen: true });
		wsMessage.set({
			id: "00000000-0000-4000-8000-000000000001",
			command: UPDATE_COMMANDS.connectedClientListUpdated,
			data: [
				client("overlay", "/stream/obs/blank?test=1"),
				client("panel", "/control-panel"),
				client("control", "/stream/control-overlay-display?test=1"),
				client("match", "/match/123")
			]
		});
		await tick();
		expect(screen.getAllByRole("button")).toHaveLength(1);
		expect(screen.getByRole("button")).toHaveClass("selected");
		wsMessage.set({
			id: "00000000-0000-4000-8000-000000000002",
			command: UPDATE_COMMANDS.connectedClientListUpdated,
			data: [client("overlay", "/control-panel")]
		});
		await tick();
		expect(screen.queryByRole("button")).not.toBeInTheDocument();
	});

	it.each(["/control-panel", "/stream/control-overlay-display", "/stream/obs/blank"])(
		"only navigates a display screen: %s",
		async (path) => {
			page.url = new URL(path, "http://localhost:5173");
			render(Layout, { children: createRawSnippet(() => ({ render: () => "<div></div>" })) });
			wsMessage.set({
				id: "00000000-0000-4000-8000-000000000003",
				command: ADMIN_COMMANDS.navigateToPage,
				data: "/stream/obs/score-green",
				destinationId: "overlay"
			});
			await tick();
			expect(goto).toHaveBeenCalledTimes(path === "/stream/obs/blank" ? 1 : 0);
		}
	);
});
