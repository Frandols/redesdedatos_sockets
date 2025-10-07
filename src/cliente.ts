import net from 'net'
import readline from 'readline'

const PORT = 4000
const HOST = '127.0.0.1'

const rl = readline.createInterface({
	input: process.stdin,
	output: process.stdout,
})

let username = null
let connected = false

const socket = net.createConnection({ host: HOST, port: PORT }, () => {
	console.log(`Conectado al servidor ${HOST}:${PORT}`)
	pedirNombre()
})

function pedirNombre() {
	rl.question('Ingrese su nombre de usuario: ', (name) => {
		username = name.trim()
		if (!username) return pedirNombre()
		socket.write(username + '\n')
		console.log(`Hola ${username}, escribí tu mensaje o usa /listar o /quitar`)
		connected = true
		rl.setPrompt('> ')
		rl.prompt()
	})
}

socket.on('data', (data) => {
	if (!connected) return

	const message = data.toString().trim()

	if (!message) return

	process.stdout.clearLine(0)
	process.stdout.cursorTo(0)
	console.log(message)
	rl.prompt(true)
})

socket.on('end', () => {
	console.log('\nEl servidor cerró la conexión.')
	process.exit()
})

socket.on('error', (error) => {
	console.error('\nOcurrió un error:', error.message)
	process.exit(1)
})

rl.on('line', (line) => {
	const msg = line.trim()
	if (!msg) return

	// Comandos locales
	if (msg === '/quitar') {
		socket.write('/quitar\n')
		socket.end()
		console.log('Desconectado del chat.')
		process.exit()
	}

	// Enviar comandos o mensajes normales al servidor
	socket.write(msg + '\n')
})
