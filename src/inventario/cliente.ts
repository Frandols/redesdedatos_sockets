import { execSync } from 'child_process'
import net from 'net'
import os from 'os'

const HOST = '127.0.0.1'
const PORT = 5000

// Recopilar información del sistema
function getSystemInfo() {
	const cpus = os.cpus()
	const totalMem = os.totalmem()
	const freeMem = os.freemem()

	let diskUsage = 'No disponible'
	try {
		diskUsage = execSync('df -h', { encoding: 'utf8' })
	} catch {}

	let processes = 'No disponible'
	try {
		processes = execSync('ps -eo pid,comm,pcpu,pmem --sort=-pcpu | head', {
			encoding: 'utf8',
		})
	} catch {}

	return {
		hostname: os.hostname(),
		platform: os.platform(),
		release: os.release(),
		arch: os.arch(),
		uptime: os.uptime(),
		cpus: cpus.map((cpu) => cpu.model),
		cpuCount: cpus.length,
		totalMemMB: (totalMem / 1024 / 1024).toFixed(2),
		freeMemMB: (freeMem / 1024 / 1024).toFixed(2),
		loadAvg: os.loadavg(),
		diskUsage,
		networkInterfaces: os.networkInterfaces(),
		processes,
	}
}

// Enviar datos al servidor
const client = net.createConnection({ host: HOST, port: PORT }, () => {
	console.log('Conectado al servidor, enviando inventario...')
	const info = getSystemInfo()
	client.write(JSON.stringify(info))
	client.end()
})
