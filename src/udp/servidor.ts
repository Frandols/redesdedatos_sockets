import dgram from 'dgram'

const PORT = 4000
const HOST = '0.0.0.0'

const server = dgram.createSocket('udp4')
// Map para guardar usuarios por dirección y puerto
const clients = new Map<string, string>()

server.on('message', (msgBuffer, rinfo) => {
	const message = msgBuffer.toString().trim()
	const clientId = `${rinfo.address}:${rinfo.port}`

	if (!message) return

	// Si el cliente aún no tiene nombre
	if (!clients.has(clientId)) {
		clients.set(clientId, message)
		console.log(`Usuario registrado: ${message} (${clientId})`)
		broadcast(`${message} se unió al chat.`, clientId)
		return
	}

	const username = clients.get(clientId)!

	// Comandos especiales
	if (message === '/listar') {
		const userList = Array.from(clients.values()).join('\n - ')
		sendMessage(
			`Usuarios conectados:\n - ${userList}\n`,
			rinfo.address,
			rinfo.port
		)
		return
	}

	if (message === '/quitar') {
		broadcast(`${username} salió del chat.`, clientId)
		clients.delete(clientId)
		return
	}

	console.log(`${username}: ${message}`)
	broadcast(`${username}: ${message}`, clientId)
})

function sendMessage(message: string, host: string, port: number) {
	server.send(message, port, host, (err) => {
		if (err) console.error('Error enviando mensaje:', err)
	})
}

function broadcast(message: string, senderId: string) {
	for (const [clientId, username] of clients.entries()) {
		if (clientId !== senderId) {
			const [host, portStr] = clientId.split(':')
			const port = parseInt(portStr)
			sendMessage(message, host, port)
		}
	}
}

server.bind(PORT, HOST, () => {
	console.log(`Servidor UDP escuchando en ${HOST}:${PORT}`)
})

server.on('error', (err) => {
	console.error('Error UDP:', err)
	server.close()
})
