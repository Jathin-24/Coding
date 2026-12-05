const event = require('events');

const emitter = new event.EventEmitter();

emitter.on('event',() => {
	console.log('Hey BRoos');
});

emitter.emit('event');