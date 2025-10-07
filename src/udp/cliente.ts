import dgram from 'dgram'
import readline from 'readline'

const PORT = 4000
const HOST = '127.0.0.1'

const client = dgram.createSocket('udp4')

function sendMessage(message: string) {
	client.send(message, PORT, HOST, (err) => {
		if (err) console.error('Error enviando mensaje:', err)
	})
}

client.on('message', (msgBuffer) => {
	const message = msgBuffer.toString().trim()
	if (!message) return

	process.stdout.clearLine(0)
	process.stdout.cursorTo(0)
	console.log(message)
	rl.prompt(true)
})

const rl = readline.createInterface({
	input: process.stdin,
	output: process.stdout,
})

let username: string | null = null

function pedirNombre() {
	rl.question('Ingrese su nombre de usuario: ', (name) => {
		username = name.trim()
		if (!username) return pedirNombre()
		sendMessage(username)
		console.log(`Hola ${username}, escribí tu mensaje o usa /listar o /quitar`)
		rl.setPrompt('> ')
		rl.prompt()
	})
}

pedirNombre()

rl.on('line', (line) => {
	const msg = line.trim()
	if (!msg) return

	if (msg === '/quitar') {
		sendMessage('/quitar')
		console.log('Desconectado del chat.')
		process.exit()
	}

	sendMessage(msg)
})
