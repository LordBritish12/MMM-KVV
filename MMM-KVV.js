/* Magic Mirror
 * Module: MMM-KVV
 *
 * By yo-less / https://github.com/yo-less
 * MIT Licensed.
 * 
 * v1.1.0
 */

Module.register("MMM-KVV", {

    defaults: {
		apiBase: 'https://projekte.kvv-efa.de/sl3-alone/XSLT_DM_REQUEST',
		stopID: 'de:08212:89',
		maxConn: '8',
		lines: '',
		direction: '',
		labelRow: true,
		stopName: 'KVV',
        reload: 0,                  // ms between requests; 0 = every minute with presence detection, else every 5 minutes
		presenceTimeout: 0          // no requests this long (ms) after the last USER_PRESENCE; 0 = always request
    },

    getTranslations: function () {
        return {
            en: "translations/en.json",
            de: "translations/de.json"
        };
    },

    getStyles: function () {
        return ["MMM-KVV.css"];
    },

    start: function () {
        Log.info("Starting module: " + this.name);
		this.config.id = this.identifier; // tells several instances apart
		this.present = true;
		this.presenceDetection = this.config.presenceTimeout > 0; // or as soon as a USER_PRESENCE arrives
		this.lastPresence = Date.now();
		this.request();
		setInterval(() => this.tick(), 10 * 1000);
    },

	reloadInterval: function () {
		return Math.max(this.config.reload || (this.presenceDetection ? 1 : 5) * 60 * 1000, 30 * 1000);
	},

	request: function () {
		this.lastRequest = Date.now();
		this.sendSocketNotification("CONFIG", Object.assign({}, this.config, { reload: this.reloadInterval() }));
	},

	tick: function () {
		// PIR modules usually only report presence, not absence, hence the timeout
		if (this.config.presenceTimeout > 0 && Date.now() - this.lastPresence > this.config.presenceTimeout) {
			this.setPresent(false);
		}
		if (!this.present) return;
		if (Date.now() - this.lastRequest >= this.reloadInterval()) this.request();
		if (this.kvv_data) this.updateDom(); // counts the minutes down between the requests
	},

	setPresent: function (present) {
		if (present === this.present) return;
		this.present = present;
		if (present) {
			this.request(); // update now
		} else {
			this.kvv_data = null; // would be outdated when somebody comes back
			this.updateDom();
		}
	},

    notificationReceived: function (notification, payload) {
		if (notification === 'USER_PRESENCE') {
			this.presenceDetection = true;
			if (payload) this.lastPresence = Date.now();
			this.setPresent(Boolean(payload));
		}
    },

    socketNotificationReceived: function (notification, payload) {
		if (notification === "TRAMS" && payload.id === this.identifier && this.present) {
			this.kvv_data = payload.data;
			this.config.stopName = payload.data.stopName;
			this.updateDom();
	    }
	},

	minutesLeft: function (tram) {
		return tram.minute - Math.floor(Date.now() / 60000);
	},

    getDom: function () {

		// Auto-create MagicMirror header

		var wrapper = document.createElement("div");
        var header = document.createElement("header");
        header.textContent = this.config.stopName;
        wrapper.appendChild(header);

		// Loading data notification

	    if (!this.kvv_data) {
            var text = document.createElement("div");
            text.innerHTML = this.translate("LOADING");
            text.className = "small dimmed";
            wrapper.appendChild(text);
			return wrapper;
		}

		// Connections table (lines and direction are already filtered by the node helper)

		var table = document.createElement("table");
		table.classList.add("small", "table");
		var trams = this.kvv_data.departures
			.filter((tram) => this.minutesLeft(tram) >= 0)
			.slice(0, Number(this.config.maxConn) || undefined);

		if (trams.length > 0 && this.config.labelRow) {
			table.appendChild(this.createLabelRow());
		}
		table.appendChild(this.createSpacerRow());

		if (trams.length > 0) {
			trams.forEach((tram) => table.appendChild(this.createDataRow(tram)));
			if (this.hidden) this.show(5000, () => {}, { lockString: this.identifier });
		} else {
			table.appendChild(this.createNoTramRow());
			if (!this.hidden) this.hide(10000, () => {}, { lockString: this.identifier });
		}
		wrapper.appendChild(table);

		return wrapper;
	},

    createLabelRow: function () {
        var labelRow = document.createElement("tr");
		
        var lineLabel = document.createElement("th");
		lineLabel.className = "line";
        lineLabel.innerHTML = this.translate("LINE");
        labelRow.appendChild(lineLabel);

        var destinationLabel = document.createElement("th");
		destinationLabel.className = "destination";
        destinationLabel.innerHTML = this.translate("DESTINATION");
        labelRow.appendChild(destinationLabel);

        var departureLabel = document.createElement("th");
		departureLabel.className = "departure";
        departureLabel.innerHTML = this.translate("DEPARTURE");
        labelRow.appendChild(departureLabel);
		
		return labelRow;
    },

    createSpacerRow: function () {
        var spacerRow = document.createElement("tr");
		
		var spacerHeader = document.createElement("th");
		spacerHeader.className = "spacerRow";
		spacerHeader.setAttribute("colSpan", "3");
		spacerHeader.innerHTML = "";
		spacerRow.appendChild(spacerHeader); 
      	
		return spacerRow;
    },

	
    createNoTramRow: function () {
        var noTramRow = document.createElement("tr");
		
		var noTramHeader = document.createElement("th");
		noTramHeader.className = "noTramRow";
		noTramHeader.setAttribute("colSpan", "3");
		noTramHeader.innerHTML = this.translate("NO-TRAMS");
		noTramRow.appendChild(noTramHeader); 
      	
		return noTramRow;
    },
	
    createDataRow: function (data) {
        var row = document.createElement("tr");

        var line = document.createElement("td");
		line.className = "line";
        line.textContent = data.route;
        row.appendChild(line);

        var destination = document.createElement("td");
        destination.textContent = data.destination;
        row.appendChild(destination);

        var departure = document.createElement("td");
		departure.className = "departure";
		var minutes = this.minutesLeft(data);
        if (minutes === 0) {
			departure.innerHTML = this.translate("NOW");
		} else if (minutes === 1) {
			departure.innerHTML = 'In 1 ' + this.translate("MINUTE");
		} else if (minutes < 10) {
			departure.innerHTML = 'In ' + minutes + ' ' + this.translate("MINUTES");
		} else {
			departure.innerHTML = data.clock + this.translate("TIME");
		}
        row.appendChild(departure);

        return row;
    }

});
