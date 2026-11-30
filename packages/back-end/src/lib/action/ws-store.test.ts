import { EventEmitter } from "node:events"
import type { WebSocket } from "ws"
import { afterEach, expect, it, vi } from "vitest"
import { ADMIN_COMMANDS, UPDATE_COMMANDS } from "@dartsFlow/shared-ws"
import { addWsToStore, getConnectedClients, sendWsMessageById, updateClientScreen } from "./ws-store.js"
import { clientListTopic } from "./topics/topic-connected-clients.js"

vi.mock("./ping-pong.js", () => ({ setPingPongGame: vi.fn() }))
vi.mock("./topics/topic-match.js", () => ({ matchTopic: { unsubscribe: vi.fn() } }))
vi.mock("./topics/topic-match-list.js", () => ({ matchListTopic: { unsubscribe: vi.fn() } }))

class FakeSocket extends EventEmitter {
	self = this
	send = vi.fn()
	close() {
		this.emit("close")
	}
}

const sockets: FakeSocket[] = []
const connect = (screen: string) => {
	const socket = new FakeSocket()
	sockets.push(socket)
	addWsToStore(socket as unknown as WebSocket, "127.0.0.1", screen)
	return socket
}

afterEach(() => {
	for (const socket of sockets.splice(0)) socket.close()
})

it("sends serializable screen lists on subscription, connection, navigation and disconnection", () => {
	const panel = connect("/control-panel")
	clientListTopic.subscribe(getConnectedClients()[0].id)
	const lastMessage = () => JSON.parse(panel.send.mock.lastCall![0])
	expect(lastMessage().command).toBe(UPDATE_COMMANDS.connectedClientListUpdated)
	expect(lastMessage().data).toEqual(getConnectedClients())

	const overlay = connect("/stream/obs/blank")
	const display = getConnectedClients().find(({ screen }) => screen === "/stream/obs/blank")!
	expect(lastMessage().data).toContainEqual(display)
	expect(Object.keys(display).sort()).toEqual(["id", "ip", "screen"])

	const navigation = {
		id: crypto.randomUUID(),
		command: ADMIN_COMMANDS.navigateToPage,
		data: "/stream/obs/score-green",
		destinationId: display.id
	} as const
	sendWsMessageById(display.id, navigation)
	expect(JSON.parse(overlay.send.mock.lastCall![0])).toEqual(navigation)
	updateClientScreen(display.id, navigation.data)
	expect(lastMessage().data).toContainEqual({ ...display, screen: navigation.data })
	overlay.close()
	expect(lastMessage().data).toHaveLength(1)
	expect(lastMessage().data[0].screen).toBe("/control-panel")
})
