import net from 'net'

const PORT = 4000
const HOST = '0.0.0.0'

const clients = new Set<net.Socket>()
const usernames = new Map()

/**
 * Retransmitir un mensaje recibido a todos los clientes excepto al que lo envió.
 *
 * @param message El mensaje a retransmitir.
 * @param senderSocket El socket que envió el mensaje.
 */
function broadcast(message: string, senderSocket: net.Socket) {
	for (const client of clients) {
		if (client !== senderSocket) {
			client.write(message + '\n')
		}
	}
}

const server = net.createServer((socket) => {
	socket.setEncoding('utf8')
	clients.add(socket)

	const remote = `${socket.remoteAddress}:${socket.remotePort}`
	console.log(`Se conectó un cliente: ${remote}`)
	// Avisar a todos que alguien se unió
	broadcast(`${remote} se ha unido al chat.`, socket)

	let username: string | null = null
	// Cuando recibe un mensaje
	socket.on('data', (data: string) => {
		const message = data.trim()

		if (!message) return

		// Si todavía no estableció nombre
		if (!username) {
			username = message
			usernames.set(socket, username)
			console.log(`Usuario conectado: ${username} (${remote})`)
			broadcast(`${remote} ahora se llama ${username}.`, socket)
			return
		}

		// Comandos especiales
		if (message === '/listar') {
			const userList = Array.from(usernames.values()).join('\n - ')
			socket.write(`Usuarios conectados:\n - ${userList}\n`)
			return
		}

		if (message === '/quitar') {
			broadcast(`${username} salió del chat.`, socket)
			socket.end()
			clients.delete(socket)
			return
		}

		console.log(`${username}: ${message}`)
		broadcast(`${username}: ${message}`, socket)
	})

	// Cuando el cliente se desconecta
	socket.on('end', () => {
		console.log(`Se desconectó un cliente: ${remote}`)
		clients.delete(socket)
		broadcast(`${remote} salió del chat.`, socket)
	})

	socket.on('error', (err) => {
		console.error(`Error con ${remote}:`, err.message)
		clients.delete(socket)
		broadcast(`${remote} salió del chat.`, socket)
	})
})

server.on('error', (error) => console.error('Ocurrió un error', error))

server.listen(PORT, HOST, () => {
	console.log(`Servidor TCP escuchando en ${HOST}:${PORT}`)
})
