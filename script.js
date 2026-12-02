/*  =========================================================================
	 OBJECT MODEL
	========================================================================= */

	/*  ----------------------------------------
		 APP DATA
		---------------------------------------- */

		class AppData
		{
			constructor() {
				this.isCatPurring = false;
				this.isMenuOn = false;
				this.alreadyPickedCursors = [];
			}
		}

		var app = new AppData();

	/*  ----------------------------------------
		 SITE
		---------------------------------------- */

		class Site
		{
			constructor(i, o, n, l, d, pict, url) {
				this.id = i;
				this.object = o;
				this.name = n;
				this.logo = l;
				this.description = d;
				this.img = pict;
				this.link = url;
			}
		}

		var lSite = [
			new Site(
				"arnaud-engineer",
				"work-backpack",
				"arnaud.engineer",
				"/rsrc/img/logos/arnaud-engineer.svg",
				"<p>besoin d'un développeur web ? d'un ingénieur informatique \"touche à tout\" ? d'un profil technique mais \"pas que\" ?</p><p>Alors, n'hésite pas à visiter mon site pro, où tu trouvereras mon CV et ma carte de visite.</p>",
				"/img",
				"https://arnaud.engineer"
			),
			new Site(
				"truesizes",
				"ruler",
				"truesiz.es",
				"/rsrc/img/logos/truesizes.svg",
				"<p>Ça donne quoi déjà 25cm x 17cm ?</p><p>Mon frère m'a un jour fait la réflexion qu'il était dommage de ne pas pouvoir afficher la vrai taille d'un objet sur les sites de e-commerce. et pour cause, les langages web ne sont absolument pas conçus pour ça.</p><p>truesiz.es est une tentative de lui offir cet outil (et aux autres), grâce à des fonctionnalités expérimentales de calibration automatique. Au besoin, il y a aussi un outil de calibration manuelle (à l'aide d'un objet ou en sélectionnant une taille d'écran).</p>",
				"/img",
				"https://truesiz.es"
			),
			new Site(
				"jolitube",
				"macbook",
				"JoliTube",
				"/rsrc/img/logos/jolitube.svg",
				"<p>\"La télévision, pour ceux qui préfèrent youtube\"</p><p>auprès de mes amis, j'ai souvent la réputation d'etre celui qui va ramener des vidéos bizarres qui sortent de nulle part. En effet, depuis quinze ans, j'ai beaucoup (trop ?) exploré les tréfonds de youtube, dailymotion, vimeo, ...</p><p>jolitube est un florilège de mon historique, avec aussi bien des choses connues que des étrangetées à 200 vues. Le tout, organisé en une cinquantaine de chaînes thématiques pour toutes les envies : films, séries, comédie, musique, ambiance, curiosités ...<p>enfin, c'est aussi un moyen de me persuader que je n'ai pas trop perdu mon temps ... en faisant perdre celui des autres !</p>",
				"/img",
				"https://jolitube.com"
			)/*,
			new Site(
				"tarzanne",
				"tarzanne",
				"Tarzanne",
				"/logo",
				"Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
				"/img",
				"https://tarzanne.com"
			)*/
		];

/*  =========================================================================
	 FUNCTIONS
	========================================================================= */

	/*  ----------------------------------------
		 MENU
		---------------------------------------- */


	function menuOnOff()
	{
		setMenuOpen(!app.isMenuOn);
	}

	function setMenuOpen(open)
	{
		document.getElementById("menu").classList.toggle("displayed", open);
		app.isMenuOn = open;
		if (!languageParams.has("monitor")) languageChoice.inert = !open;
		document.querySelector("main").style.overflow = open ? "hidden" : "auto";
	}


	/*  ----------------------------------------
		 DESCRIPTION FRAMES (post-it)
		---------------------------------------- */

		function displayFrame(origin, site)
		{
			for(let i=0 ; i < lSite.length ; i++) {
				if(site === lSite[i].id) {
					renderSiteText(lSite[i]);
					document.getElementById("content-link").setAttribute("href" , lSite[i].link);
					document.getElementById("content-logo").setAttribute("src" , lSite[i].logo);
					document.getElementById("content-logo").alt = site === "bnf-access" ? "BnF Access × EasyBnF" : "";
					document.getElementById("content-logo").style.display = "block";
				}
			}


			document.getElementById("link-presentation").classList.add("displayed");
			origin.setAttribute("onclick", "hideFrame(this, '" + site + "');");
			document.getElementById("link-presentation-background").setAttribute("onclick", "hideFrame(this, '" + site + "');");
			if (site === "advent") document.getElementById("content-link").focus({ preventScroll: true });
		}

		function hideFrame(origin, site)
		{

			document.getElementById("link-presentation").classList.remove("displayed");
			document.getElementById("content-description").innerHTML = "";
			document.getElementById("content-link").textContent = "";
			document.getElementById("content-link").removeAttribute("href");
			document.getElementById("content-logo").setAttribute("src" , "");
			document.getElementById("content-logo").style.display = "none";

			for(let i=0 ; i < lSite.length ; i++) {
				document.getElementById(lSite[i].object).setAttribute("onclick", "displayFrame(this, '" + lSite[i].id + "');");
			}
			if (site === "advent") document.getElementById("christmas-tree").focus({ preventScroll: true });
		}


	/*  ----------------------------------------
		 DAY / NIGHT
		---------------------------------------- */

		function setDayMode()
		{
			turnOnLight();
			jacquouilleAnimation();
		}

			function turnOnLight()
			{
				document.getElementsByTagName('body')[0].classList.remove("night");
				document.getElementById('bulle').setAttribute("src", "/rsrc/img/bulle-jour.svg");

				document.getElementById('switch').setAttribute("src", "/rsrc/img/switch-on.svg");
				document.getElementById('switch').setAttribute("onclick", "setNightMode();");
			}

		function setNightMode()
		{
			turnOffLight();
			jacquouilleAnimation();
		}

			function turnOffLight()
			{
				document.getElementsByTagName('body')[0].classList.add("night");
				document.getElementById('bulle').setAttribute("src", "/rsrc/img/bulle-nuit.svg");

				document.getElementById('switch').setAttribute("src", "/rsrc/img/switch-off.svg");
				document.getElementById('switch').setAttribute("onclick", "setDayMode();");
			}

		function jacquouilleAnimation()
		{
			document.getElementById('jacquouille').classList.add('displayed');
			document.getElementById('bulle').classList.add('displayed');
			setTimeout(() => {
				document.getElementById('jacquouille').classList.remove('displayed');
				document.getElementById('bulle').classList.remove('displayed');
			}, 1000);

		}


	/*  ----------------------------------------
		 MOUSE
		---------------------------------------- */

		function getStupidCursor()
		{
			let lStupidCursors = ["cursor-default", "stupid-shooter", "stupid-pig", "stupid-pikachu", "stupid-sonic", "stupid-saber"];

			// PICK THE NEXT RANDOM CURSOR
			if (app.alreadyPickedCursors.length === lStupidCursors.length)
				app.alreadyPickedCursors = [app.alreadyPickedCursors[app.alreadyPickedCursors.length - 1]];
			let i = Math.floor(Math.random() * lStupidCursors.length);
			while(app.alreadyPickedCursors.includes(i) || (app.alreadyPickedCursors.length === 0 && i === 0)) {
				i = Math.floor(Math.random() * lStupidCursors.length);
			}
			app.alreadyPickedCursors.push(i);

			// LINK THE IMAGE
			const cursorImages = name => "url('/rsrc/cursors/" + name + ".png'), url('/rsrc/cursors/small/" + name + ".png')";
			const defaultCursorPath = cursorImages(lStupidCursors[i]) + ", default";
			const onMouseCursorPath = cursorImages(i === 0 ? "cursor-pointer" : lStupidCursors[i]) + ", pointer";

			// UPDATE THE CURSOR
			applyCursorTheme(document, defaultCursorPath, onMouseCursorPath);

			syncMonitorCursor(document.getElementById("mouse"));
		}

		function applyCursorTheme(room, defaultCursor, onMouseCursor)
		{
			while (room) {
				room.documentElement.style.setProperty("--defaultCursor", defaultCursor);
				room.documentElement.style.setProperty("--onMouseCursor", onMouseCursor);
				room = room.getElementById("monitor-display")?.contentDocument;
			}
		}

		function monitorCursorSource(target)
		{
			const activeCursor = target.ownerDocument.defaultView.getComputedStyle(target).cursor;
			const image = activeCursor.match(/^url\(["']?([^)"']+)["']?\)/)?.[1];
			const fallback = activeCursor === "pointer" ? "cursor-pointer" : "cursor-default";
			return new URL(image || "/rsrc/cursors/" + fallback + ".png", document.baseURI).href;
		}

		function syncMonitorCursor(target, cursor = document.getElementById("cursor"))
		{
			const source = monitorCursorSource(target);
			if (cursor.src !== source) cursor.src = source;
		}


	/*  ----------------------------------------
		 VEGA
		---------------------------------------- */

		function catPurring()
		{
			if(app.isCatPurring === false) {
				document.getElementById("cat-purring").play();
				app.isCatPurring = true;
			}
			else {
				document.getElementById("cat-purring").pause();
				app.isCatPurring = false;
			}
		}


	/*  ----------------------------------------
		 YOUTUBE PLAYER LOADING
		---------------------------------------- */

    // YouTube accepts these videos individually when the playlist ID fails on HTTP previews.
    const previewRadioTracks = [
        "65HkE_8wSSs", "v1K4EAXe2oo", "Sh0qn2SvQ20", "WF34N4gJAKE", "wTL0t_HHkZI",
        "QxSIXfYkJVA", "8kIcRg9yfg4", "g6t8g6ka4W0", "NJ8ENV0fFkg", "BUIzq-HcNPA"
    ];
    const radioPlaylist = location.protocol === "http:" ? previewRadioTracks : {
        listType: "playlist",
        list: "PLEJ0pOW0FHeE3D-6R_NE-UPF7z48Etdai",
        index: 0
    };
    let player;
    let radioApiScript;

        function initYT()
        {
            if (radioApiScript) return;

            radioApiScript = document.createElement("script");
            radioApiScript.src = "https://www.youtube.com/iframe_api";
            radioApiScript.addEventListener("error", () => {
                radioApiScript.remove();
                radioApiScript = undefined;
                stopRadioRequest();
            }, { once: true });
            document.head.append(radioApiScript);
        }

        // CALL THE YOUTUBE API TO GET A PLAYER
        function onYouTubeIframeAPIReady()
        {
        	try
        	{
        		// Instanciation of the player
	            const preview = Array.isArray(radioPlaylist);
	            player = new YT.Player('player', {
	                videoId: preview ? radioPlaylist[0] : undefined,
	                height: '100%',
	                width: '100%',
	                playerVars: {
	                    ...(preview ? { playlist: radioPlaylist.slice(1).join(",") } : radioPlaylist),
	                    autoplay: 0,
	                    playsinline: 1,
	                    origin: location.origin
	                },
	                events: {
	                    onReady: onRadioReady,
	                    onStateChange: onRadioStateChange,
	                    onError: onRadioError,
	                    onAutoplayBlocked: stopRadioRequest
	                }
	            });
        	}
        	catch(e) { console.log(e); }
        }


        let radioRequested = false;
        let radioReady = false;
        let unavailableTracks = 0;

        function onRadioReady(event)
        {
            radioReady = true;
            if (radioRequested) event.target.loadPlaylist(radioPlaylist);
            else if (!event.target.getPlaylist()?.length) event.target.cuePlaylist(radioPlaylist);
        }

        function onRadioStateChange(event)
        {
            const playing = event.data === YT.PlayerState.PLAYING;
            if (playing) unavailableTracks = 0;
            document.getElementById("radio").classList.toggle("playing", playing && radioRequested);
            if (event.data === YT.PlayerState.ENDED &&
                event.target.getPlaylistIndex() === event.target.getPlaylist()?.length - 1)
                stopRadioRequest();
        }

        function stopRadioRequest()
        {
            radioRequested = false;
            unavailableTracks = 0;
            document.getElementById("radio").classList.remove("playing");
        }

        function onRadioError(event)
        {
            if (!radioRequested) return;

            const playlist = event.target.getPlaylist();
            const index = event.target.getPlaylistIndex();
            const unavailableVideo = [5, 100, 101, 150].includes(event.data);
            if (!unavailableVideo || !playlist?.length || !Number.isInteger(index) || index < 0 ||
                ++unavailableTracks >= playlist.length) {
                stopRadioRequest();
                return;
            }

            event.target.playVideoAt((index + 1) % playlist.length);
        }

        function playPause()
        {
            if (radioRequested) {
                stopRadioRequest();
                if (radioReady) player.pauseVideo();
            } else {
                radioRequested = true;
                if (!radioReady) {
                    initYT();
                    return;
                }
                if (player.getPlaylist()?.length) player.playVideo();
                else player.loadPlaylist(radioPlaylist);
            }
        }










/*  =========================================================================
	 DEMO
	========================================================================= */

	/*  ----------------------------------------
		 DEMO
		---------------------------------------- */

		/*  ---------------
			 DEMO
			--------------- */

document.addEventListener('DOMContentLoaded', function(event)
{
	const office = document.getElementById("myOffice");
	const monitor = document.getElementById("monitor-display");
	const cursor = document.getElementById("cursor");
	const monitorParams = new URLSearchParams(location.search);
	const monitorDepth = Number(monitorParams.get("monitor"));
	if (monitorDepth > 0) {
		const outline = document.getElementById("object-hover-outline");
		// The reflected outlines must shrink with the object, including at the innermost level.
		outline.setAttribute("primitiveUnits", "objectBoundingBox");
		const [outer, inner] = outline.querySelectorAll("feMorphology");
		outer.setAttribute("radius", ".035");
		inner.setAttribute("radius", ".022");
	}
	const phoneSizedScreen = matchMedia("(any-pointer: coarse)").matches && Math.min(screen.width, screen.height) < 600;
	// Hardware hints are approximate and may be absent, especially on Safari.
	const hasHardwareHeadroom = navigator.hardwareConcurrency >= 8 && navigator.deviceMemory >= 8;
	const singleReflection = phoneSizedScreen && !hasHardwareHeadroom;
	let hoveredObjectId;

	function syncMonitorHover()
	{
		for (let frame = monitor; frame && !frame.hidden;) {
			const room = frame.contentDocument;
			const previous = room?.querySelector(".mirrored-hover");
			const replica = hoveredObjectId && room?.getElementById(hoveredObjectId);
			if (previous && previous !== replica) previous.classList.remove("mirrored-hover");
			replica?.classList.add("mirrored-hover");
			frame = room?.getElementById("monitor-display");
		}
	}

	document.addEventListener("mouseover", event => {
		const object = event.target.closest("#animated_macbook, #christmas-tree, #menu-button, #home-link") ||
			event.target.closest("#myOffice [id]");
		if (hoveredObjectId === object?.id) return;
		hoveredObjectId = object?.id;
		syncMonitorHover();
	});

	document.addEventListener("mouseout", event => {
		if (event.relatedTarget || !hoveredObjectId) return;
		hoveredObjectId = undefined;
		syncMonitorHover();
	});

	function cursorPlacement(x, y, width, height, screenCursor, followViewport = false)
	{
		const maxX = Math.max(0, width - screenCursor.offsetWidth);
		const maxY = Math.max(0, height - screenCursor.offsetHeight);
		if (followViewport) {
			x = width ? x * maxX / width : 0;
			y = height ? y * maxY / height : 0;
		}
		return {
			screenCursor,
			x: Math.max(0, Math.min(x, maxX)),
			y: Math.max(0, Math.min(y, maxY))
		};
	}

	function moveMonitorCursor({ screenCursor, x, y }, source)
	{
		if (screenCursor.src !== source) screenCursor.src = source;
		const transform = "translate3d(" + x + "px, " + y + "px, 0)";
		if (screenCursor.style.transform !== transform) screenCursor.style.transform = transform;
	}

	function mapRoomAxis(point, viewport, start, end, replicaViewport, replicaStart, replicaEnd)
	{
		if (point < start)
			return point / start * Math.max(0, replicaStart);
		if (point > end)
			return replicaEnd + (point - end) / (viewport - end) * Math.max(0, replicaViewport - replicaEnd);
		return replicaStart + (point - start) / (end - start) * (replicaEnd - replicaStart);
	}

	let pendingPointer;
	let pointerFrame;

	function queueMonitorPointer(event)
	{
		if (monitor.hidden) return;
		pendingPointer = event;
		pointerFrame ??= requestAnimationFrame(updateMonitorPointer);
	}

	function updateMonitorPointer()
	{
		pointerFrame = undefined;
		const { target, clientX, clientY } = pendingPointer;
		if (target.ownerDocument !== document) {
			moveMonitorCursor(cursorPlacement(clientX, clientY, monitor.clientWidth, monitor.clientHeight, cursor), monitorCursorSource(target));
			return;
		}

		const placements = monitorPointerPlacements(pendingPointer);
		const [point] = placements;
		const counter = sheepCounterOpen && monitor.contentDocument?.getElementById("sheep-counter");
		const bounds = counter && !counter.hidden ? counter.getBoundingClientRect() : null;
		const overCounter = point && bounds && point.x >= bounds.left && point.x < bounds.right &&
			point.y >= bounds.top && point.y < bounds.bottom;
		const cursorSource = sheepCounterGesture?.moving || overCounter
			? new URL("/rsrc/cursors/cursor-default.png", document.baseURI).href
			: monitorCursorSource(target);
		for (const placement of placements) moveMonitorCursor(placement, cursorSource);
	}

	function monitorPointerPlacements({ target, clientX, clientY }) {
		const object = target.closest("#myOffice [id], header [id]");
		const source = object?.getBoundingClientRect();
		const page = document.documentElement;
		const placements = [];
		let officeRect;
		let room = document;

		for (let frame = monitor; frame && !frame.hidden; frame = room?.getElementById("monitor-display")) {
			const screenCursor = room.getElementById("cursor");
			room = frame.contentDocument;
			const destination = object && room?.getElementById(object.id)?.getBoundingClientRect();
			const width = frame.clientWidth;
			const height = frame.clientHeight;

			if (destination && source.width && source.height) {
				placements.push(cursorPlacement(
					destination.left + (clientX - source.left) / source.width * destination.width,
					destination.top + (clientY - source.top) / source.height * destination.height,
					width, height, screenCursor
				));
			} else {
				officeRect ??= office.getBoundingClientRect();
				const replicaOffice = room?.getElementById("myOffice")?.getBoundingClientRect();
				placements.push(cursorPlacement(
					mapRoomAxis(clientX, page.clientWidth, officeRect.left, officeRect.right, width, replicaOffice?.left ?? 0, replicaOffice?.right ?? width),
					mapRoomAxis(clientY, page.clientHeight, officeRect.top, officeRect.bottom, height, replicaOffice?.top ?? 0, replicaOffice?.bottom ?? height),
					width, height, screenCursor, true
				));
			}
		}

		return placements;
	}

	document.addEventListener("mousemove", event => {
		if (!sheepCounterGesture) queueMonitorPointer(event);
	});

	const jacquouille = document.getElementById("jacquouille");
	const bubble = document.getElementById("bulle");
	const menu = document.getElementById("menu");

	const sheepPerNap = 10;
	let sheepJumps = 0;
	let sheepAsleep = false;
	let sheepCounterOpen = false;
	let sheepCounterPosition;
	let sheepCounterGesture;
	let suppressCounterClick = false;

	function syncSheepCounter() {
		monitor.classList.toggle("sheep-counter-open", sheepCounterOpen);
		for (let frame = monitor; frame && !frame.hidden;) {
			const room = frame.contentDocument;
			const counter = room?.getElementById("sheep-counter");
			if (counter) {
				counter.hidden = !sheepCounterOpen;
				if (sheepCounterOpen) {
					counter.querySelector("output").value = String(sheepJumps);
					const view = room.defaultView;
					if (sheepCounterPosition) {
						counter.style.left = sheepCounterPosition.x * Math.max(0, view.innerWidth - counter.offsetWidth) + "px";
						counter.style.top = sheepCounterPosition.y * Math.max(0, view.innerHeight - counter.offsetHeight) + "px";
					}
				}
			}
			frame = room?.getElementById("monitor-display");
		}
	}

	function sheepCounterPointer(event) {
		const target = document.elementFromPoint(event.clientX, event.clientY);
		if (!target) return;
		const [point] = monitorPointerPlacements({ target, clientX: event.clientX, clientY: event.clientY });
		if (point) return { ...point, target, clientX: event.clientX, clientY: event.clientY };
	}

	function sheepCounterHit(point, counter) {
		for (const control of counter.querySelectorAll("h2, button")) {
			const bounds = control.getBoundingClientRect();
			if (point.x >= bounds.left && point.x < bounds.right && point.y >= bounds.top && point.y < bounds.bottom) {
				return control.tagName === "BUTTON" ? "close" : "move";
			}
		}
	}

	if (monitorDepth === 0) {
		document.addEventListener("pointerdown", event => {
			if (event.button !== 0 || sheepCounterGesture) return;
			suppressCounterClick = false;
			if (!sheepCounterOpen || sheepAsleep || menu.classList.contains("displayed") ||
				document.getElementById("link-presentation").classList.contains("displayed")) return;
			// A drawing gesture belongs to the foreground from its first point.
			if (event.target.closest("#myPics")) return;

			const counter = monitor.contentDocument?.getElementById("sheep-counter");
			const point = sheepCounterPointer(event);
			if (!counter || counter.hidden || !point) return;
			const action = sheepCounterHit(point, counter);
			if (!action) return;

			const localControl = point.target.closest("button, a[href], [onclick]");
			if (action === "close" && localControl) return;

			const rect = counter.getBoundingClientRect();
			sheepCounterGesture = {
				pointer: event.pointerId, action, x: point.x - rect.left, y: point.y - rect.top,
				startX: event.clientX, startY: event.clientY, moving: false
			};
			if (action === "move" && localControl) return;
			suppressCounterClick = true;
			queueMonitorPointer(point);
			document.documentElement.setPointerCapture(event.pointerId);
			event.preventDefault();
			event.stopPropagation();
		}, true);

		document.addEventListener("pointermove", event => {
			const gesture = sheepCounterGesture;
			if (event.pointerId !== gesture?.pointer) return;
			const point = sheepCounterPointer(event);
			if (!point) return;
			queueMonitorPointer(point);
			if (gesture.action !== "move") return;
			if (!gesture.moving) {
				if (Math.hypot(event.clientX - gesture.startX, event.clientY - gesture.startY) < 6) return;
				gesture.moving = true;
				suppressCounterClick = true;
				document.documentElement.setPointerCapture(event.pointerId);
			}

			const counter = monitor.contentDocument?.getElementById("sheep-counter");
			if (!counter) return;
			const maxX = Math.max(0, monitor.clientWidth - counter.offsetWidth);
			const maxY = Math.max(0, monitor.clientHeight - counter.offsetHeight);
			sheepCounterPosition = {
				x: maxX ? Math.min(1, Math.max(0, (point.x - gesture.x) / maxX)) : 0,
				y: maxY ? Math.min(1, Math.max(0, (point.y - gesture.y) / maxY)) : 0
			};
			syncSheepCounter();
		});

		for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
			document.addEventListener(type, event => {
				if (event.pointerId !== sheepCounterGesture?.pointer) return;
				const action = sheepCounterGesture.action;
				sheepCounterGesture = undefined;
				const point = sheepCounterPointer(event);
				if (point) queueMonitorPointer(point);
				if (type !== "pointerup" || action !== "close") return;
				const counter = monitor.contentDocument?.getElementById("sheep-counter");
				if (!counter || !point || sheepCounterHit(point, counter) !== "close") return;
				sheepCounterOpen = false;
				syncSheepCounter();
			});
		}

		document.addEventListener("click", event => {
			if (!suppressCounterClick || event.detail === 0) return;
			suppressCounterClick = false;
			event.preventDefault();
			event.stopPropagation();
		}, true);
		window.addEventListener("resize", syncSheepCounter);
	}

	function syncMonitorScene()
	{
		const screenDocument = monitor.contentDocument;
		const characterInMonitor = screenDocument?.getElementById("jacquouille");
		const bubbleInMonitor = screenDocument?.getElementById("bulle");
		if (!characterInMonitor || !bubbleInMonitor) return;

		screenDocument.documentElement.classList.add("monitor-view");
		if (screenDocument.documentElement.lang !== document.documentElement.lang)
			monitor.contentWindow.setDeskLanguage(document.documentElement.lang);
		screenDocument.body.classList.toggle("night", document.body.classList.contains("night"));
		const switchInMonitor = screenDocument.getElementById("switch");
		const lightSwitch = document.getElementById("switch");
		for (const attribute of ["src", "onclick"]) {
			const value = lightSwitch.getAttribute(attribute);
			if (switchInMonitor.getAttribute(attribute) !== value) switchInMonitor.setAttribute(attribute, value);
		}
		const bubbleSource = bubble.getAttribute("src");
		if (bubbleInMonitor.getAttribute("src") !== bubbleSource)
			bubbleInMonitor.setAttribute("src", bubbleSource);
		characterInMonitor.classList.toggle("displayed", jacquouille.classList.contains("displayed"));
		bubbleInMonitor.classList.toggle("displayed", bubble.classList.contains("displayed"));
		const menuInMonitor = screenDocument.getElementById("menu");
		const menuOpen = menu.classList.contains("displayed");
		if (menuInMonitor && menuInMonitor.classList.contains("displayed") !== menuOpen)
			monitor.contentWindow.setMenuOpen(menuOpen);
	}

	const monitorSceneObserver = new MutationObserver(syncMonitorScene);
	monitorSceneObserver.observe(document.body, { attributeFilter: ["class"] });
	monitorSceneObserver.observe(jacquouille, { attributeFilter: ["class"] });
	monitorSceneObserver.observe(bubble, { attributeFilter: ["class", "src"] });
	monitorSceneObserver.observe(menu, { attributeFilter: ["class"] });
	syncMonitorScene();

	monitor.addEventListener("load", () => {
		syncMonitorScene();
		if (monitorDepth === 0) syncSheepCounter();
		if (hoveredObjectId) syncMonitorHover();
		const theme = document.documentElement.style;
		if (theme.getPropertyValue("--defaultCursor"))
			applyCursorTheme(monitor.contentDocument, theme.getPropertyValue("--defaultCursor"), theme.getPropertyValue("--onMouseCursor"));
		monitor.contentDocument?.addEventListener("mousemove", queueMonitorPointer);
	});


	// scroll directly to bottom for mobile browsers
	//window.scrollTo(0,document.body.scrollHeight);














	let drawingPointer;
	let x = 0;
	let y = 0;

	const myPics = document.getElementById('myPics');
	const context = myPics.getContext('2d');

	// Render the same decoded MacBook frame in the reflections while the source is on screen.
	const videoSource = document.getElementById("jolitube");
	if (monitorDepth === 0 && !singleReflection &&
		typeof videoSource.requestVideoFrameCallback === "function") {
		let mirrors = [];
		let sourceVisible = false;
		let monitorVisible = false;
		let videoFrame;

		function updateVideoMirrors() {
			const visible = monitorVisible && !document.hidden;
			if (visible && sourceVisible && !videoSource.paused && !videoSource.error && mirrors.length) {
				videoFrame ??= videoSource.requestVideoFrameCallback(paintVideoMirrors);
				return;
			}

			if (videoFrame !== undefined) videoSource.cancelVideoFrameCallback(videoFrame);
			videoFrame = undefined;
			if (!visible) return;

			for (const { video, canvas } of mirrors) {
				if (canvas.hidden) continue;
				if (video.readyState && Math.abs(video.currentTime - videoSource.currentTime) > .05)
					video.currentTime = videoSource.currentTime;
				canvas.hidden = true;
				video.hidden = false;
				video.play().catch(() => {});
			}
		}

		function paintVideoMirrors() {
			videoFrame = undefined;
			const { videoWidth, videoHeight } = videoSource;
			if (videoWidth && videoHeight) {
				for (const { video, canvas, context } of mirrors) {
					if (canvas.width !== videoWidth) canvas.width = videoWidth;
					if (canvas.height !== videoHeight) canvas.height = videoHeight;
					context.drawImage(videoSource, 0, 0);
					if (canvas.hidden) {
						canvas.hidden = false;
						video.pause();
						video.hidden = true;
					}
				}
			}
			updateVideoMirrors();
		}

		monitor.addEventListener("load", () => {
			mirrors = [];
			for (let frame = monitor; frame && !frame.hidden;) {
				const room = frame.contentDocument;
				const video = room?.getElementById("jolitube");
				if (!video) break;
				let canvas = video.parentNode.querySelector(".monitor-video-copy");
				if (!canvas) {
					canvas = room.createElement("canvas");
					canvas.className = "monitor-video-copy";
					canvas.hidden = true;
					canvas.setAttribute("aria-hidden", "true");
					video.after(canvas);
				}
				const context = canvas.getContext("2d", { alpha: false });
				if (context) mirrors.push({ video, canvas, context });
				frame = room.getElementById("monitor-display");
			}
			updateVideoMirrors();
		});

		const videoVisibility = new IntersectionObserver(entries => {
			for (const entry of entries) {
				if (entry.target === videoSource) sourceVisible = entry.isIntersecting;
				else monitorVisible = entry.isIntersecting;
			}
			updateVideoMirrors();
		});
		videoVisibility.observe(videoSource);
		videoVisibility.observe(monitor);
		document.addEventListener("visibilitychange", updateVideoMirrors);
		videoSource.addEventListener("playing", updateVideoMirrors);
		videoSource.addEventListener("pause", updateVideoMirrors);
		videoSource.addEventListener("error", updateVideoMirrors);
	}

	const notepadToolButton = document.getElementById("notepad-tool");
	const notepadStorageKey = "arnaud.cool.notepad";
	let notepadTool = "pen";
	let notepadDirty = false;
	let restoringNotepad = false;

	function resizeNotepadCanvas() {
		const rect = myPics.getBoundingClientRect();
		if (!rect.width || !rect.height) return;
		// Keep fine pen strokes in the bitmap even on the smallest reflected screen.
		const density = Math.max(window.devicePixelRatio || 1, monitorDepth ? 64 / rect.width : 1);
		const width = Math.round(rect.width * density);
		const height = Math.round(rect.height * density);
		if (!width || !height || (myPics.width === width && myPics.height === height)) return;

		const previous = document.createElement("canvas");
		previous.width = myPics.width;
		previous.height = myPics.height;
		previous.getContext("2d").drawImage(myPics, 0, 0);
		myPics.width = width;
		myPics.height = height;
		context.drawImage(previous, 0, 0, width, height);
		context.setTransform(density, 0, 0, density, 0, 0);
		queueNotepadSync();
	}

	function restoreNotepad() {
		let saved;
		try {
			saved = localStorage.getItem(notepadStorageKey);
		} catch {
			return; // The notepad still works when storage is disabled.
		}
		if (!saved?.startsWith("data:image/png;base64,")) return;

		restoringNotepad = true;
		const image = new Image();
		image.onload = () => {
			context.save();
			context.resetTransform();
			context.drawImage(image, 0, 0, myPics.width, myPics.height);
			context.restore();
			restoringNotepad = false;
			queueNotepadSync();
		};
		image.onerror = () => { restoringNotepad = false; };
		image.src = saved;
	}

	function saveNotepad() {
		if (!notepadDirty) return;
		try {
			localStorage.setItem(notepadStorageKey, myPics.toDataURL("image/png"));
			notepadDirty = false;
		} catch {
			// Leave the current drawing available if storage is full or disabled.
		}
	}

	let toolCursorPreview;

	function selectNotepadTool(tool) {
		notepadTool = tool;
		myPics.dataset.tool = tool;
		notepadToolButton.setAttribute("aria-pressed", String(tool === "eraser"));
		document.documentElement.dataset.notepadCursorPreview = tool;
		refreshNotepadCursor();
		clearTimeout(toolCursorPreview);
		toolCursorPreview = setTimeout(() => {
			delete document.documentElement.dataset.notepadCursorPreview;
			refreshNotepadCursor();
		}, 350);
		queueNotepadSync();
	}

	function refreshNotepadCursor() {
		if (!pendingPointer) return;
		const { clientX, clientY } = pendingPointer;
		const target = document.elementFromPoint(clientX, clientY);
		if (target) queueMonitorPointer({ target, clientX, clientY });
	}

	let swappingNotepadTool = false;

	async function swapNotepadTool() {
		if (swappingNotepadTool) return;

		const nextTool = notepadTool === "pen" ? "eraser" : "pen";
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
			selectNotepadTool(nextTool);
			return;
		}

		const buttons = [notepadToolButton];
		for (const replica of monitorNotepads()) {
			const button = replica.ownerDocument.getElementById("notepad-tool");
			if (button) buttons.push(button);
		}
		swappingNotepadTool = true;
		try {
			const pickups = buttons.map(button => button.querySelector(".notepad-" + nextTool).animate(
				[
					{ transform: "translateY(0) rotate(0deg)", opacity: 1, easing: "ease-out" },
					{ transform: "translateY(-15px) rotate(-18deg)", opacity: 1, offset: .32, easing: "ease-in-out" },
					{ transform: "translateY(-20px) rotate(16deg)", opacity: 1, offset: .64, easing: "ease-out" },
					{ transform: "translateY(-22px) rotate(8deg)", opacity: 1, offset: .75 },
					{ transform: "translateY(-25px) rotate(1deg)", opacity: 0 }
				],
				{ duration: 500, fill: "forwards" }
			));
			await pickups[0].finished;

			const restingTool = notepadTool;
			selectNotepadTool(nextTool);
			const drops = buttons.map((button, index) => {
				pickups[index].cancel();
				button.setAttribute("aria-pressed", String(nextTool === "eraser"));
				const incoming = button.querySelector(".notepad-" + restingTool);
				const start = -incoming.getBoundingClientRect().bottom - 8;
				return incoming.animate(
					[
						{ transform: `translateY(${start}px)`, easing: "cubic-bezier(.58, .04, .85, .45)" },
						{ transform: "translateY(0)", offset: .86, easing: "ease-out" },
						{ transform: "translateY(-2px)", offset: .94, easing: "ease-in" },
						{ transform: "translateY(0)" }
					],
					{ duration: 440 }
				);
			});
			await drops[0].finished;
		} finally {
			swappingNotepadTool = false;
		}
	}

	if (monitorDepth === 0) {
		notepadToolButton.addEventListener("click", swapNotepadTool);
		window.addEventListener("pagehide", saveNotepad);
	} else {
		notepadToolButton.tabIndex = -1;
	}

	let notepadFrame;

	function queueNotepadSync() {
		notepadFrame ??= requestAnimationFrame(syncMonitorNotepad);
	}

	function syncMonitorNotepad() {
		notepadFrame = undefined;
		if (!myPics.width || !myPics.height) return;
		for (const replica of monitorNotepads()) {
			if (!replica.width || !replica.height) continue;
			const room = replica.ownerDocument;
			const button = room.getElementById("notepad-tool");
			const pressed = notepadToolButton.getAttribute("aria-pressed");
			if (button && button.getAttribute("aria-pressed") !== pressed) button.setAttribute("aria-pressed", pressed);
			const replicaContext = replica.getContext('2d');
			replicaContext.save();
			replicaContext.resetTransform();
			replicaContext.clearRect(0, 0, replica.width, replica.height);
			replicaContext.drawImage(myPics, 0, 0, replica.width, replica.height);
			replicaContext.restore();
		}
	}

	function* monitorNotepads() {
		for (let frame = monitor; frame && !frame.hidden;) {
			const screen = frame.contentDocument;
			const replica = screen?.getElementById('myPics');
			if (replica) yield replica;
			frame = screen?.getElementById('monitor-display');
		}
	}

	const notepadSizeObserver = new MutationObserver(queueNotepadSync);
	const canvasSizeAttributes = { attributeFilter: ['width', 'height'] };

	function observeMonitorNotepad() {
		notepadSizeObserver.disconnect();
		notepadSizeObserver.observe(myPics, canvasSizeAttributes);
		for (const replica of monitorNotepads()) notepadSizeObserver.observe(replica, canvasSizeAttributes);
		queueNotepadSync();
	}

	resizeNotepadCanvas();
	window.addEventListener("resize", resizeNotepadCanvas);
	if (monitorDepth === 0) restoreNotepad();

	monitor.addEventListener('load', observeMonitorNotepad);
	observeMonitorNotepad();

	if (monitorDepth === 0) {
		monitor.src = `?monitor=1&lang=${document.documentElement.lang}${singleReflection ? "&single-reflection" : ""}`;
		monitor.hidden = false;
	} else if (monitorDepth === 1 && !monitorParams.has("single-reflection")) {
		// Each level needs a distinct URL for browsers to allow the nested frame.
		monitor.src = `?monitor=2&lang=${document.documentElement.lang}`;
		monitor.hidden = false;
	}


	myPics.addEventListener('pointerdown', event => {
		if (monitorDepth || restoringNotepad || drawingPointer !== undefined || event.button !== 0) return;
		const rect = myPics.getBoundingClientRect();
		x = event.clientX - rect.left;
		y = event.clientY - rect.top;
		drawingPointer = event.pointerId;
		myPics.setPointerCapture(drawingPointer);
		drawLine(x, y, x, y);
	});

	function drawToPointer(event) {
		if (event.pointerId !== drawingPointer) return;
		const rect = myPics.getBoundingClientRect();
		const nextX = event.clientX - rect.left;
		const nextY = event.clientY - rect.top;
		if (x !== nextX || y !== nextY) drawLine(x, y, nextX, nextY);
		x = nextX;
		y = nextY;
	}

	function clearDrawingPointer(event) {
		if (event.pointerId !== drawingPointer) return;
		drawingPointer = undefined;
		saveNotepad();
	}

	myPics.addEventListener('pointermove', drawToPointer);
	myPics.addEventListener('pointerup', event => {
		drawToPointer(event);
		clearDrawingPointer(event);
	});
	myPics.addEventListener('pointercancel', clearDrawingPointer);
	myPics.addEventListener('lostpointercapture', clearDrawingPointer);

	function drawLine(x1, y1, x2, y2) {
		const erase = notepadTool === "eraser";
		const width = erase ? 14 : 2;
		context.save();
		context.globalCompositeOperation = erase ? "destination-out" : "source-over";
		context.beginPath();
		if (x1 === x2 && y1 === y2) {
			context.arc(x1, y1, width / 2, 0, Math.PI * 2);
			context.fill();
		} else {
			context.lineWidth = width;
			context.lineCap = "round";
			context.moveTo(x1, y1);
			context.lineTo(x2, y2);
			context.stroke();
		}
		context.restore();
		notepadDirty = true;
		queueNotepadSync();
	}












	const sheepButton = document.getElementById("brick-sheep");
	if (monitorDepth) sheepButton.tabIndex = -1;
	else sheepButton.addEventListener("click", hopSheep);

	let sheepAudio;
	let sheepJumping = false;

	function playSheepClack() {
		if (sheepAudio?.state !== "running") return;
		const noise = sheepAudio.createBuffer(1, Math.round(sheepAudio.sampleRate * .027), sheepAudio.sampleRate);
		const samples = noise.getChannelData(0);
		for (let i = 0; i < samples.length; i++) {
			samples[i] = (2 * Math.random() - 1) * (1 - i / samples.length) ** 3;
		}
		const click = sheepAudio.createBufferSource();
		const filter = sheepAudio.createBiquadFilter();
		const volume = sheepAudio.createGain();
		click.buffer = noise;
		filter.type = "bandpass";
		filter.frequency.value = 1370;
		filter.Q.value = .8;
		volume.gain.value = .27;
		click.connect(filter).connect(volume).connect(sheepAudio.destination);
		click.start();
	}

	function updateSheepEyelids() {
		const cycleProgress = sheepJumps % sheepPerNap;
		const eyelidHeight = sheepAsleep ? 80 : Math.max(0, cycleProgress - 3) * 5;
		document.documentElement.style.setProperty("--sheep-eyelid-height", eyelidHeight + "%");
		document.documentElement.classList.toggle("sheep-asleep", sheepAsleep);
	}

	const sheepNap = document.getElementById("sheep-nap");
	const sheepNapTime = document.getElementById("sheep-nap-time");
	const sheepAlarmStop = document.getElementById("sheep-alarm-stop");
	let sheepNapInterval;
	let sheepAlarmSource;
	let sheepAlarmBuffer;

	function loadSheepAlarm() {
		return fetch("/rsrc/sounds/retro-alarm.mp3")
			.then(response => {
				if (!response.ok) throw new Error("Could not load the nap alarm");
				return response.arrayBuffer();
			})
			.then(bytes => sheepAudio.decodeAudioData(bytes))
			.catch(() => null);
	}

	async function ringSheepAlarm() {
		sheepAlarmStop.hidden = false;
		sheepAlarmStop.focus();
		if (!sheepAudio) return;

		const buffer = await sheepAlarmBuffer ?? await loadSheepAlarm();
		if (!buffer || sheepAlarmStop.hidden) return;
		sheepAlarmSource = sheepAudio.createBufferSource();
		sheepAlarmSource.buffer = buffer;
		sheepAlarmSource.loop = true;
		sheepAlarmSource.connect(sheepAudio.destination);
		sheepAlarmSource.start();
		if (sheepAudio.state !== "running") sheepAudio.resume().catch(() => {});
	}

	sheepAlarmStop.addEventListener("click", () => {
		sheepAlarmSource?.stop();
		sheepAlarmSource?.disconnect();
		sheepAlarmSource = undefined;
		sheepAlarmStop.hidden = true;
		sheepButton.focus();
	});

	function startSheepNap() {
		if (sheepAudio) sheepAlarmBuffer = loadSheepAlarm();
		const closureDuration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 110;
		setTimeout(() => {
			const deadline = Date.now() + 24 * 60 * 1000;
			function updateNapTime() {
				const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
				sheepNapTime.value = String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
				if (seconds === 0) {
					clearInterval(sheepNapInterval);
					sheepNap.close();
					ringSheepAlarm();
				}
			}
			updateNapTime();
			sheepNap.showModal();
			sheepNapInterval = setInterval(updateNapTime, 250);
		}, closureDuration);
	}

	sheepNap.querySelector("button").addEventListener("click", () => sheepNap.close());
	sheepNap.addEventListener("cancel", event => event.preventDefault());
	sheepNap.addEventListener("close", () => {
		clearInterval(sheepNapInterval);
		sheepAsleep = false;
		updateSheepEyelids();
		syncSheepCounter();
	});

	function countSheepLanding() {
		sheepJumps++;
		sheepAsleep = sheepJumps % sheepPerNap === 0;
		updateSheepEyelids();
		syncSheepCounter();
		playSheepClack();
		if (sheepAsleep) startSheepNap();
	}

	async function hopSheep() {
		if (sheepJumping || sheepAsleep || !sheepAlarmStop.hidden) return;
		sheepCounterOpen = true;
		syncSheepCounter();
		const Audio = window.AudioContext || window.webkitAudioContext;
		if (Audio) {
			sheepAudio ??= new Audio();
			if (sheepAudio.state === "suspended") sheepAudio.resume().catch(() => {});
		}
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
			countSheepLanding();
			return;
		}

		const sheep = [sheepButton.firstElementChild];
		for (const replica of monitorNotepads()) {
			const image = replica.ownerDocument.querySelector("#brick-sheep img");
			if (image) sheep.push(image);
		}
		sheepJumping = true;
		try {
			const jumps = sheep.map(image => image.animate([
				{ transform: "translateY(0) rotate(0)", easing: "cubic-bezier(.15,.55,.35,1)" },
				{ transform: "translateY(-21%) rotate(-9deg)", offset: .45, easing: "cubic-bezier(.45,0,.8,.42)" },
				{ transform: "translateY(0) rotate(2deg)" }
			], { duration: 300 }));
			await jumps[0].finished;
			countSheepLanding();
			const landings = sheep.map(image => image.animate([
				{ transform: "rotate(2deg)" },
				{ transform: "rotate(-1.5deg)", offset: .45 },
				{ transform: "rotate(0)" }
			], { duration: 105, easing: "ease-out" }));
			await landings[0].finished;
		} finally {
			sheepJumping = false;
		}
	}

	if (monitorDepth === 0) window.addEventListener("load", initYT, { once: true });



});







