"use client";

class EventEmitter {
	constructor() {
		this.events = {};
	}

	subscribe(event, callback) {
		if (typeof callback !== "function") {
			console.error(`Callback for event ${event} is not a function`);
			return;
		}

		if (!this.events[event]) this.events[event] = [];
		this.events[event].push(callback);
	}

	emit(event, data) {
		if (this.events[event]) {
			this.events[event].forEach((callback) => {
				if (typeof callback === "function") {
					callback(data);
				} else {
					console.error(`Callback for event ${event} is not a function`);
				}
			});
		} else {
			console.warn(`No subscribers for event ${event}`);
		}
	}
}

const eventEmitter = new EventEmitter();

export default eventEmitter;
