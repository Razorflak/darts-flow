import { cleanup, fireEvent, render, screen } from "@testing-library/svelte";
import { afterEach, expect, it } from "vitest";
import CreateGame from "./CreateGame.svelte";

afterEach(cleanup);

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
