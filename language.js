const languageParams = new URLSearchParams(location.search);
const languageChoice = document.getElementById("language-choice");
const languageOptions = languageChoice.querySelectorAll("button");
const languageTin = document.getElementById("language-tin");
let tinAngle = 0;
const menu = document.getElementById("menu");
const menuText = document.getElementById("menu-text");
const menuTextFace = menuText.firstElementChild;
const localizedElements = Array.from(document.querySelectorAll("[data-translate]"), element => {
	const attribute = element.dataset.translateAttribute;
	return { element, attribute, french: element.dataset.french ?? (attribute ? element.getAttribute(attribute) : element.innerHTML) };
});

function initialLanguage() {
	const requested = languageParams.get("lang");
	if (requested === "fr" || requested === "en") return requested;
	return document.documentElement.lang;
}

function setDeskLanguage(language) {
	document.documentElement.lang = language;
	for (const { element, attribute, french } of localizedElements) {
		const value = language === "en" ? english[element.dataset.translate] : french;
		if (attribute) element.setAttribute(attribute, value);
		else element.innerHTML = value;
	}
	for (const option of languageOptions) {
		option.setAttribute("aria-pressed", String(option.lang === language));
	}
	const otherLanguage = language === "fr" ? "en" : "fr";
	languageTin.setAttribute("aria-label", language === "fr" ? "Read in English" : "Lire en français");
	if (languageTin.lang !== otherLanguage) {
		// An odd number of half-turns reveals the other label.
		tinAngle = languageTin.lang ? tinAngle + 540 : (language === "en" ? 180 : 0);
		languageTin.style.setProperty("--tin-angle", tinAngle + "deg");
		languageTin.lang = otherLanguage;
	}
	const canonical = new URL(language === "en" ? "/en/" : "/", "https://arnaud.cool");
	document.querySelector('link[rel="canonical"]').href = canonical.href;
	document.querySelector('[property="og:url"]').content = canonical.href;
	document.querySelector('[property="og:locale"]').content = language === "fr" ? "fr_FR" : "en_US";

	const activeProjectLink = document.getElementById("content-link").getAttribute("href");
	if (activeProjectLink) {
		const site = lSite.find(project => project.link === activeProjectLink);
		if (site) renderSiteText(site);
	}
	const monitor = document.getElementById("monitor-display");
	monitor.contentWindow?.setDeskLanguage?.(language);
}

function renderSiteText(site) {
	const isEnglish = document.documentElement.lang === "en";
	const [name, description] = (isEnglish && englishSites[site.id]) || [site.name, site.description];
	document.getElementById("content-description").innerHTML = description;
	document.getElementById("content-link").textContent = (isEnglish ? "Visit " : "Visiter ") + name;
}

setDeskLanguage(initialLanguage());

languageTin.hidden = false;
if (languageParams.has("monitor")) {
	languageTin.tabIndex = -1;
} else {
	languageChoice.hidden = false;
	for (const option of languageOptions) {
		option.addEventListener("click", () => selectDeskLanguage(option.lang));
	}
	languageTin.addEventListener("click", () => selectDeskLanguage(languageTin.lang));
}

async function selectDeskLanguage(language) {
	for (const animation of [...menuText.getAnimations(), ...menuTextFace.getAnimations()]) {
		animation.cancel();
	}
	if (document.documentElement.lang === language) return;

	if (menu.classList.contains("displayed") &&
		!matchMedia("(prefers-reduced-motion: reduce)").matches) {
		const style = getComputedStyle(document.documentElement);
		const timing = {
			duration: parseFloat(style.getPropertyValue("--language-spin-duration")),
			easing: style.getPropertyValue("--language-spin-easing").trim()
		};
		const spin = menuText.animate(
			[{ transform: "rotateY(0deg)" }, { transform: "rotateY(540deg)" }],
			timing
		);
		// Flip the lettering at 90°, 270° and 450° so it always reads left to right.
		menuTextFace.animate(
			[
				{ transform: "scaleX(1)", offset: 0, easing: "steps(1, end)" },
				{ transform: "scaleX(-1)", offset: 1 / 6, easing: "steps(1, end)" },
				{ transform: "scaleX(1)", offset: 1 / 2, easing: "steps(1, end)" },
				{ transform: "scaleX(-1)", offset: 5 / 6 },
				{ transform: "scaleX(-1)", offset: 1 }
			],
			timing
		);
		while (spin.playState === "running" && (spin.effect.getComputedTiming().progress ?? 0) < .5) {
			await new Promise(requestAnimationFrame);
		}
		if (spin.playState === "idle") return; // A more recent click replaced this turn.
	}

	const url = new URL(location.href);
	url.pathname = language === "en" ? "/en/" : "/";
	url.searchParams.delete("lang");
	history.replaceState(history.state, "", url);
	setDeskLanguage(language);
}
