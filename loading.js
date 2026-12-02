(() => {
	if (window !== window.top) {
		if (new URLSearchParams(location.search).has("monitor")) document.documentElement.classList.add("monitor-view");
		return;
	}

	// Prepare the connection without making the desk wait for the radio.
	if (!new URLSearchParams(location.search).has("monitor")) {
		const connection = document.createElement("link");
		connection.rel = "preconnect";
		connection.href = "https://www.youtube.com";
		document.head.append(connection);
	}

	const loader = document.getElementById("desk-loading");
	const canvas = loader.querySelector("canvas");
	const ink = canvas.getContext("2d");
	if (!ink) return;

	const size = 132;
	const density = Math.min(window.devicePixelRatio || 1, 2);
	canvas.width = canvas.height = size * density;
	ink.scale(density, density);
	ink.lineCap = ink.lineJoin = "round";

	const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
	// Keep the latest turn and a half of the gesture.
	const turn = Math.PI * 2;
	const trailSpan = turn * 1.5;
	const sampleStep = .045;
	const trail = [];
	let angle = -Math.PI * .85;
	let turnStart = reducedMotion ? angle - trailSpan : angle;
	let from = newOval();
	let to = newOval(from);
	let nextSample = turnStart;
	let frame;
	let lastPaint;
	let gestureTime = 0;
	let erasing = false;

	function newOval(previous) {
		const radius = 26 + Math.random() * 9;
		const stretch = .17 + Math.random() * .16;
		const swing = (.65 + Math.random() * .9) * (Math.random() < .5 ? -1 : 1);
		return {
			wide: radius * (1 + stretch),
			narrow: radius * (1 - stretch),
			tilt: previous ? previous.tilt + swing : Math.random() * Math.PI,
			wobble: .6 + Math.random() * .85,
			asymmetry: (Math.random() - .5) * 2
		};
	}

	function pointAt(phase) {
		const t = Math.min(1, (phase - turnStart) / turn);
		const smooth = t * t * (3 - 2 * t);
		const blend = key => from[key] + (to[key] - from[key]) * smooth;
		const bump = blend("wobble") * Math.sin(3 * phase + .6) + .36 * Math.sin(5 * phase - .4);
		const x = (blend("wide") + bump) * Math.cos(phase);
		const y = (blend("narrow") + bump) * Math.sin(phase) + blend("asymmetry") * Math.cos(2 * phase);
		const tilt = blend("tilt");
		return {
			phase,
			x: size / 2 + x * Math.cos(tilt) - y * Math.sin(tilt),
			y: size / 2 + x * Math.sin(tilt) + y * Math.cos(tilt)
		};
	}

	function extendTrail() {
		while (nextSample <= angle) {
			if (nextSample >= turnStart + turn) {
				turnStart += turn;
				from = to;
				to = newOval(from);
			}
			trail.push(pointAt(nextSample));
			nextSample += sampleStep;
		}
	}

	function paint(tailPhase) {
		while (trail[1]?.phase <= tailPhase) trail.shift();

		ink.clearRect(0, 0, size, size);
		ink.strokeStyle = "#000";
		ink.lineWidth = 2.65;
		ink.beginPath();

		const tip = pointAt(angle);
		const [tail, following = tip] = trail;
		const span = following.phase - tail.phase;
		const fraction = span > 0 ? Math.max(0, (tailPhase - tail.phase) / span) : 0;
		ink.moveTo(tail.x + (following.x - tail.x) * fraction, tail.y + (following.y - tail.y) * fraction);
		for (let i = 1; i < trail.length; i++) ink.lineTo(trail[i].x, trail[i].y);

		ink.lineTo(tip.x, tip.y);
		ink.stroke();
	}

	function animate(now) {
		const elapsed = Math.min(now - (lastPaint ?? now), 50);
		lastPaint = now;
		gestureTime += elapsed;
		const progress = Math.min(1, gestureTime / 730);
		const acceleration = .52 + .48 * progress * progress * (3 - 2 * progress);
		// On an oval, the tight turns sit at the ends of the long axis.
		const pace = .84 + .32 * Math.sin(angle) ** 2;
		const cruiseProgress = Math.min(1, Math.max(0, (gestureTime - 650) / 850));
		const cruiseMultiplier = 1 + cruiseProgress ** 2 * (3 - 2 * cruiseProgress);
		angle += elapsed * turn * pace * acceleration * cruiseMultiplier / 950;
		extendTrail();
		paint(angle - trailSpan);
		frame = requestAnimationFrame(animate);
	}

	loader.hidden = false;
	document.documentElement.classList.add("desk-is-loading");
	const drawingDelay = setTimeout(() => {
		if (reducedMotion) {
			extendTrail();
			paint(angle - trailSpan);
			return;
		}
		frame = requestAnimationFrame(animate);
	}, 250);

	function reveal() {
		cancelAnimationFrame(frame);
		document.documentElement.classList.remove("desk-is-loading");
		loader.hidden = true;
		if (reducedMotion) return;

		const root = document.documentElement;
		root.classList.add("desk-is-drawing");
		const animations = document.getAnimations().filter(
			animation => ["desk-zone", "desk-screen", "desk-notepad-ink"].includes(animation.animationName)
		);
		const template = document.getElementById("desk-marker-template");
		const markers = new Map();
		const paintedTargets = [];
		for (const animation of animations) {
			if (animation.animationName !== "desk-zone") continue;
			const { target } = animation.effect;
			if (target.id === "monitor-background") continue;

			const { delay, duration } = animation.effect.getTiming();
			const timing = delay + ":" + duration;
			let marker = markers.get(timing);
			if (!marker) {
				marker = template.cloneNode(true);
				const passes = marker.querySelectorAll("animate");
				if (typeof passes[0].beginElementAt !== "function") break;

				marker.id = "desk-marker-" + markers.size;
				template.parentNode.append(marker);
				const passDuration = duration * .46 / passes.length;
				passes.forEach((pass, index) => {
					pass.setAttribute("dur", passDuration + "ms");
					pass.beginElementAt((delay + duration * .51 + index * passDuration) / 1000);
				});
				markers.set(timing, marker);
			}

			target.style.setProperty("--desk-marker", 'url("#' + marker.id + '")');
			paintedTargets.push(target);
		}
		Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
			root.classList.remove("desk-is-drawing");
			for (const target of paintedTargets) target.style.removeProperty("--desk-marker");
			for (const marker of markers.values()) marker.remove();
		});
	}

	function finishDrawing() {
		if (erasing) return;
		erasing = true;
		clearTimeout(drawingDelay);
		cancelAnimationFrame(frame);
		if (reducedMotion || trail.length < 2) {
			reveal();
			return;
		}

		const tail = Math.max(trail[0].phase, angle - trailSpan);
		const eraseDuration = 540 * (angle - tail) / trailSpan;
		const started = performance.now();

		function erase(now) {
			const progress = (now - started) / eraseDuration;
			if (progress >= 1) {
				ink.clearRect(0, 0, size, size);
				reveal();
				return;
			}
			paint(tail + (angle - tail) * progress);
			frame = requestAnimationFrame(erase);
		}

		frame = requestAnimationFrame(erase);
	}

	const maxWait = setTimeout(finishDrawing, 8000);
	window.addEventListener("load", () => {
		document.fonts.ready.then(() => {
			clearTimeout(maxWait);
			finishDrawing();
		});
	}, { once: true });
})();
