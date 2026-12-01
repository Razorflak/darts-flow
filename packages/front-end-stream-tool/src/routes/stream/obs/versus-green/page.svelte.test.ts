import { cleanup, render, screen } from "@testing-library/svelte";
import { createMatch, createTeam } from "@dartsFlow/match-utils";
import { UPDATE_COMMANDS } from "@dartsFlow/shared-ws";
import { tick } from "svelte";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { wsMessage } from "$stores/wsStores.svelte";
import Page from "./+page.svelte";

vi.mock("$stores/wsStores.svelte", async () => {
	const { writable } = await import("svelte/store");
	return { wsMessage: writable(null), onWsConnect: writable(0), sendMessage: vi.fn() };
});

beforeEach(() => wsMessage.set(null));
afterEach(cleanup);

async function showMatch(
	left: { firstName: string; name: string }[],
	right: { firstName: string; name: string }[]
) {
	const result = render(Page);
	wsMessage.set({
		id: crypto.randomUUID(),
		command: UPDATE_COMMANDS.matchUpdate,
		data: createMatch(createTeam(left, 501, true), createTeam(right, 501, false), 1, "", "")
	});
	await tick();
	return result.container;
}

it.each([
	["Thibault", "Tricole", "France", "Michael", "Smith", "Angleterre"],
	["Peter", "Wright", "Écosse", "Kim", "Huybrechts", "Belgique"]
])(
	"places the flags outside %s and %s",
	async (first1, name1, country1, first2, name2, country2) => {
		const container = await showMatch(
			[{ firstName: first1, name: name1 }],
			[{ firstName: first2, name: name2 }]
		);
		expect(container.querySelector(".team-left")!.firstElementChild).toBe(
			screen.getByAltText(`Drapeau : ${country1}`)
		);
		expect(container.querySelector(".team-right")!.lastElementChild).toBe(
			screen.getByAltText(`Drapeau : ${country2}`)
		);
	}
);

it("keeps all doubles flags outside the team names", async () => {
	const container = await showMatch(
		[
			{ firstName: "Thibault", name: "Tricole" },
			{ firstName: "Michael", name: "Smith" }
		],
		[
			{ firstName: "Peter", name: "Wright" },
			{ firstName: "Kim", name: "Huybrechts" }
		]
	);
	expect(
		[...container.querySelector(".team-left")!.children].map(({ tagName }) => tagName)
	).toEqual(["IMG", "IMG", "SPAN"]);
	expect(
		[...container.querySelector(".team-right")!.children].map(({ tagName }) => tagName)
	).toEqual(["SPAN", "IMG", "IMG"]);
});

it("keeps unknown players visible without guessing their flags", async () => {
	const container = await showMatch(
		[{ firstName: "Joueur", name: "Inconnu" }],
		[{ firstName: "Autre", name: "Joueur" }]
	);
	expect(screen.getByText("JOUEUR INCONNU")).toBeInTheDocument();
	expect(screen.getByText("AUTRE JOUEUR")).toBeInTheDocument();
	expect(container.querySelectorAll(".team-flag")).toHaveLength(0);
});
