import express, { type ErrorRequestHandler } from "express"
import request from "supertest"
import { beforeEach, expect, it, vi } from "vitest"
import { createMatch, getAllMatchFileInformations } from "../../lib/bd/match.js"
import { matchListTopic } from "../../lib/action/index.js"
import apiMatchRouter from "./match.js"

vi.mock("../../lib/bd/match.js", () => ({
	createMatch: vi.fn(),
	getAllMatchFileInformations: vi.fn(),
}))
vi.mock("../../lib/action/index.js", () => ({
	matchListTopic: { update: vi.fn() },
}))

const onError = vi.fn<ErrorRequestHandler>((_error, _req, res, _next) => {
	res.sendStatus(500)
})
const app = express().use("/api/match", apiMatchRouter).use(onError)

beforeEach(() => {
	vi.clearAllMocks()
	vi.mocked(getAllMatchFileInformations).mockResolvedValue([])
})

it("finishes the creation request after saving and broadcasting the match", async () => {
	const match = { id: "test-match", competition: "", competitionStage: "" }
	await request(app).post("/api/match").send(match).timeout(1000).expect(201)
	expect(createMatch).toHaveBeenCalledWith(match)
	expect(matchListTopic.update).toHaveBeenCalledWith([])
})

it("returns an error when saving fails instead of leaving the request pending", async () => {
	const error = new Error("Échec de l’enregistrement")
	vi.mocked(createMatch).mockImplementationOnce(() => {
		throw error
	})
	await request(app).post("/api/match").send({}).timeout(1000).expect(500)
	expect(onError.mock.calls[0][0]).toBe(error)
	expect(matchListTopic.update).not.toHaveBeenCalled()
})

it("returns an error when refreshing the match list fails", async () => {
	const error = new Error("Échec de lecture de la liste")
	vi.mocked(getAllMatchFileInformations).mockRejectedValueOnce(error)
	await request(app).post("/api/match").send({}).timeout(1000).expect(500)
	expect(onError.mock.calls[0][0]).toBe(error)
})
