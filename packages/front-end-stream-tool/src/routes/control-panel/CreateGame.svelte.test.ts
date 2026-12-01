import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/svelte";
import { matchSchema } from "@dartsFlow/models";
import { afterEach, expect, it, vi } from "vitest";
import CreateGame from "./CreateGame.svelte";

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

it.each([
	["Thibault Tricole", "Thibault", "Tricole"],
	["Michael Smith", "Michael", "Smith"],
	["Peter Wright", "Peter", "Wright"],
	["Kim Huybrechts", "Kim", "Huybrechts"]
])(
	"fills either team with %s without changing the other team",
	async (fullName, firstName, name) => {
		render(CreateGame);
		await fireEvent.click(screen.getByRole("button", { name: `${fullName} — équipe 1, joueur 1` }));
		expect(screen.getAllByPlaceholderText("Prénom")[0]).toHaveValue(firstName);
		expect(screen.getAllByPlaceholderText("Nom")[0]).toHaveValue(name);
		expect(screen.getAllByPlaceholderText("Prénom")[1]).toHaveValue("");
		expect(screen.getAllByPlaceholderText("Nom")[1]).toHaveValue("");
		await fireEvent.click(screen.getByRole("button", { name: `${fullName} — équipe 2, joueur 1` }));
		expect(screen.getAllByPlaceholderText("Prénom")[1]).toHaveValue(firstName);
		expect(screen.getAllByPlaceholderText("Nom")[1]).toHaveValue(name);
	}
);

it("fills a doubles partner independently and clears presets on reset", async () => {
	render(CreateGame);
	await fireEvent.change(screen.getByRole("combobox", { name: "Compétition" }), {
		target: { selectedIndex: 6 }
	});
	await fireEvent.click(
		screen.getByRole("button", { name: "Thibault Tricole — équipe 1, joueur 1" })
	);
	await fireEvent.click(screen.getByRole("button", { name: "Michael Smith — équipe 1, joueur 2" }));
	expect(screen.getAllByPlaceholderText("Prénom")[0]).toHaveValue("Thibault");
	expect(screen.getAllByPlaceholderText("Nom")[0]).toHaveValue("Tricole");
	expect(screen.getAllByPlaceholderText("Prénom")[1]).toHaveValue("Michael");
	expect(screen.getAllByPlaceholderText("Nom")[1]).toHaveValue("Smith");
	await fireEvent.click(screen.getByRole("button", { name: "Réinitialiser" }));
	expect(screen.getAllByPlaceholderText("Prénom")).toHaveLength(2);
	for (const input of [
		...screen.getAllByPlaceholderText("Prénom"),
		...screen.getAllByPlaceholderText("Nom")
	]) {
		expect(input).toHaveValue("");
	}
});

it.each([
	[0, 0, "", "", 1],
	[1, 0, "Simple Masculins", "", 1],
	[0, 10, "", "Finale", 1],
	[6, 0, "Doubles ", "", 2]
] as const)(
	"creates a match with competition option %i and phase option %i",
	async (competitionIndex, phaseIndex, competitionName, phaseName, playersPerTeam) => {
		const request = vi.fn().mockResolvedValue({ ok: true });
		vi.stubGlobal("fetch", request);
		const { container } = render(CreateGame);
		const competition = screen.getByRole("combobox", { name: "Compétition" });
		const phase = screen.getByRole("combobox", { name: "Phase" });
		expect(competition).not.toBeRequired();
		expect(phase).not.toBeRequired();
		await fireEvent.change(competition, { target: { selectedIndex: competitionIndex } });
		await fireEvent.change(phase, { target: { selectedIndex: phaseIndex } });
		for (const input of screen.getAllByPlaceholderText("Prénom")) {
			await fireEvent.input(input, { target: { value: "Prénom" } });
		}
		for (const input of screen.getAllByPlaceholderText("Nom")) {
			await fireEvent.input(input, { target: { value: "Nom" } });
		}
		expect(container.querySelector("form")!.checkValidity()).toBe(true);
		await fireEvent.click(screen.getByRole("button", { name: "Créer le match" }));
		await waitFor(() =>
			expect(screen.getByRole("status")).toHaveTextContent("Le match a été créé.")
		);
		expect(request).toHaveBeenCalledTimes(1);
		const match = matchSchema.parse(JSON.parse(request.mock.calls[0][1].body));
		expect(match.competition).toBe(competitionName);
		expect(match.competitionStage).toBe(phaseName);
		expect(match.teams.map(({ players }) => players.length)).toEqual([
			playersPerTeam,
			playersPerTeam
		]);
	}
);
