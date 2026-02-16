const zmq = require('zeromq/v5-compat')

const args = process.argv.slice(2)
if (args.length !== 2) {
    throw Error('не указан диапазон')
}

const min = parseInt(args[0])
const max = parseInt(args[1])
const secretNumber = Math.floor(Math.random() * (max - min + 1)) + min

console.log(`загаданное число: ${secretNumber}`)

const client = zmq.socket('req')
client.connect('tcp://localhost:60125')

client.send(JSON.stringify({ range: `${min}-${max}` }))

client.on('message', data => {
    const msg = JSON.parse(data)
    console.log('получено от сервера:', msg)

    const guess = msg.answer

    if (guess === secretNumber) {
        console.log(`сервер угадал число - ${guess}`)
        client.close()
        process.exit(0)
    } else if (guess < secretNumber) {
        console.log(`число больше`)
        client.send(JSON.stringify({ hint: 'more' }))
    } else {
        console.log(`число меньше`)
        client.send(JSON.stringify({ hint: 'less' }))
    }
})