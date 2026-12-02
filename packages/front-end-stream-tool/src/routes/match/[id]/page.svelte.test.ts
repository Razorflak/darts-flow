import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";
import { createMatch, createTeam } from "@dartsFlow/match-utils";
import { afterEach, expect, it, vi } from "vitest";
import Page from "./+page.svelte";

vi.mock("$app/navigation", () => ({ goto: vi.fn() }));

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

async function openFinishSelection() {
	const request = vi.fn().mockResolvedValue({ ok: true });
	vi.stubGlobal("fetch", request);
	const data = createMatch(
		createTeam([{ firstName: "Thibault", name: "Tricole" }], 40, true),
		createTeam([{ firstName: "Michael", name: "Smith" }], 40, false),
		2,
		"",
		""
	);
	render(Page, { data });
	await fireEvent.click(screen.getByRole("button", { name: "4", exact: true }));
	await fireEvent.click(screen.getByRole("button", { name: "0", exact: true }));
	const validate = screen.getByRole("button", { name: "V", exact: true });
	await fireEvent.pointerDown(validate, { pointerType: "touch" });
	expect(screen.queryByText("Nombre de fléchettes")).not.toBeInTheDocument();
	await fireEvent.pointerUp(validate, { pointerType: "touch" });
	await fireEvent.click(validate);
	expect(screen.getByText("Nombre de fléchettes")).toBeInTheDocument();
	return request;
}

it.each([1, 2, 3])("waits for the completed tap before choosing %i darts", async (darts) => {
	const request = await openFinishSelection();
	const choice = screen.getAllByRole("button", { name: String(darts), exact: true }).at(-1)!;
	await fireEvent.pointerDown(choice, { pointerType: "touch" });
	expect(screen.getByText("Nombre de fléchettes")).toBeInTheDocument();
	expect(request).not.toHaveBeenCalled();
	await fireEvent.pointerUp(choice, { pointerType: "touch" });
	await fireEvent.click(choice);
	expect(screen.queryByText("Nombre de fléchettes")).not.toBeInTheDocument();
	expect(screen.getByRole("textbox")).toHaveValue("");
	expect(request).toHaveBeenCalledTimes(1);
	const match = JSON.parse(request.mock.calls[0][1].body);
	expect(match.sets[0].legs[0].throws).toEqual([{ score: 40, darts, teamId: match.teams[0].id }]);
});

it("waits for the completed tap before cancelling without entering a keypad digit", async () => {
	const request = await openFinishSelection();
	const cancel = screen.getByRole("button", { name: "Annuler" });
	await fireEvent.pointerDown(cancel, { pointerType: "touch" });
	expect(screen.getByText("Nombre de fléchettes")).toBeInTheDocument();
	await fireEvent.pointerUp(cancel, { pointerType: "touch" });
	await fireEvent.click(cancel);
	expect(screen.queryByText("Nombre de fléchettes")).not.toBeInTheDocument();
	expect(screen.getByRole("textbox")).toHaveValue("");
	expect(request).not.toHaveBeenCalled();
});
