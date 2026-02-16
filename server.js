const zmq = require('zeromq/v5-compat')
const server = zmq.socket('rep')

let min = 0
let max = 0
let currentGuess = 0

server.on('message', data => {
    const msg = JSON.parse(data)
    console.log('получено от клиента:', msg)

    if (msg.range) {
        const range = msg.range.split('-')
        min = parseInt(range[0])
        max = parseInt(range[1])
        currentGuess = Math.floor((min + max) / 2)
        
        server.send(JSON.stringify({ answer: currentGuess }))
        console.log(`предположение: ${currentGuess}`)
    } 
    else if (msg.hint) {
        if (msg.hint === 'more') {
            min = currentGuess + 1
        } else if (msg.hint === 'less') {
            max = currentGuess - 1
        }

        currentGuess = Math.floor((min + max) / 2)
        server.send(JSON.stringify({ answer: currentGuess }))
        console.log(`предположение: ${currentGuess}`)
    }
})

server.bind('tcp://*:60125', err => {
    if (err) throw err
    console.log('готов к игре...')
})
