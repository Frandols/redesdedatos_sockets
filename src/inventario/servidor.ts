import net from 'net'

const PORT = 5000
const HOST = '0.0.0.0'

const server = net.createServer((socket) => {
	const remote = `${socket.remoteAddress}:${socket.remotePort}`
	console.log(`Cliente conectado: ${remote}`)

	socket.on('data', (data) => {
		try {
			const info = JSON.parse(data.toString())
			console.log(`📦 Inventario recibido de ${remote}:`)
			console.log(JSON.stringify(info, null, 2))
		} catch (err) {
			console.error('Error al parsear datos del cliente:', err)
		}
	})

	socket.on('end', () => {
		console.log(`Cliente desconectado: ${remote}`)
	})

	socket.on('error', (err) => {
		console.error(`Error con ${remote}:`, err.message)
	})
})

server.listen(PORT, HOST, () => {
	console.log(`Servidor escuchando en ${HOST}:${PORT}`)
})
