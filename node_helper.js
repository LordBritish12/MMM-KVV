/* Magic Mirror
 * Module: MMM-KVV
 *
 * By yo-less
 * MIT Licensed.
 *
 * Fetches departures from the KVV journey planner (EFA). The old live.kvv.de API is gone.
 */

const NodeHelper = require("node_helper");

const DIRECTIONS = { H: "1", R: "2" }; // EFA: outbound / return
const SPARE = 10; // more departures than shown, they move up between two requests
const MIN_RELOAD = 30 * 1000;
const MAX_WAIT = 15 * 60 * 1000;

module.exports = NodeHelper.create({

	start: function () {
		console.log("Starting node helper for: " + this.name);
		this.requests = {}; // per URL: last answer and when the API may be asked again
	},

	socketNotificationReceived: function (notification, payload) {
		if (notification === "CONFIG") this.getData(payload);
	},

	getUrl: function (config) {
		const filtered = config.lines !== "" || config.direction !== "";
		const params = new URLSearchParams({
			outputFormat: "JSON",
			depType: "stopEvents",
			locationServerActive: "1",
			mode: "direct",
			type_dm: "stop",
			name_dm: config.stopID.replace(/^de:(\d{4}):/, "de:0$1:"), // stop IDs of the old API: de:8212:89
			useOnlyStops: "1",
			useRealtime: "1",
			limit: filtered ? "40" : String(Number(config.maxConn || 10) + SPARE) // the API can't filter, so fetch more
		});
		return config.apiBase + "?" + params;
	},

	getData: async function (config) {
		try {
			const answer = await this.request(this.getUrl(config), Math.max(config.reload, MIN_RELOAD));
			if (answer) this.sendSocketNotification("TRAMS", { id: config.id, data: this.parse(answer.json, config, answer.time) });
		} catch (error) {
			console.error("MMM-KVV: error getting connections for " + config.stopID + ": " + error.message);
		}
	},

	// Asks the API at most once per reload interval, no matter how many instances, browsers or presence
	// events want data; in between everybody gets the last answer. After errors it waits longer each time.
	request: function (url, reload) {
		const r = this.requests[url] = this.requests[url] || { tried: 0, failures: 0, answer: Promise.resolve(null) };
		// 5 s less than the interval, so that the regular timer isn't just too early
		const wait = Math.min(reload * 2 ** r.failures, Math.max(reload, MAX_WAIT)) - 5000;
		if (Date.now() - r.tried < wait) return r.answer;
		const last = r.answer;
		r.tried = Date.now();
		const attempt = this.fetchJson(url).then((answer) => {
			r.failures = 0;
			return answer;
		}, (error) => {
			r.failures++;
			r.answer = last;
			throw error;
		});
		r.answer = attempt.catch(() => last); // whoever asks meanwhile doesn't log the error again
		return attempt;
	},

	fetchJson: async function (url) {
		const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
		if (!response.ok) throw new Error("HTTP " + response.status);
		return { json: await response.json(), time: Date.now() };
	},

	parse: function (json, config, time) {
		const point = json.dm && json.dm.points && json.dm.points.point;
		if (!point) throw new Error("stop not found");

		// EFA returns null for no departure and a single object instead of a list for one
		let list = json.departureList || [];
		if (!Array.isArray(list)) list = [list.departure || list];

		const lines = config.lines.replace(/\s+/g, "").split(",").filter(Boolean);
		const departures = list
			.filter((d) => d.realtimeTripStatus !== "TRIP_CANCELLED" && d.servingLine.delay !== "-9999")
			.map((d) => {
				const t = d.realDateTime || d.dateTime; // real time if known, else timetable
				return {
					route: d.servingLine.number,
					destination: d.servingLine.direction,
					direction: DIRECTIONS[d.servingLine.liErgRiProj && d.servingLine.liErgRiProj.direction],
					minute: Math.floor(time / 60000) + Number(d.countdown), // minutes since 1970, as the browser counts down
					clock: t.hour.padStart(2, "0") + ":" + t.minute.padStart(2, "0")
				};
			})
			.filter((d) => lines.length === 0 || lines.includes(d.route.replace(/\s+/g, "")))
			.filter((d) => config.direction === "" || d.direction === String(config.direction))
			.sort((a, b) => a.minute - b.minute) // EFA sorts by timetable, not by real time
			.slice(0, Number(config.maxConn) + SPARE || undefined);

		return { stopName: point.name.replace(", ", " "), departures: departures };
	}
});
