// The page works without this script: every download link in index.html
// already points at a real release. This script picks the visitor's platform
// and moves the links to the newest release.

const PLATFORMS = {
	windows: { label: 'Download for Windows', asset: '_x64-setup.exe', note: 'Free. You need Old World installed. Install steps are below.' },
	mac: { label: 'Download for Mac', asset: '_aarch64.dmg', note: 'Free. Needs an Apple chip (M1 or later), Old World, and a short setup, shown below.' },
	linux: { label: 'Download for Linux', asset: '_amd64.deb', note: 'Free. For Debian and Ubuntu. You need Old World installed.' }
};

function detectPlatform() {
	const ua = navigator.userAgent;
	// iPads report themselves as Macs, but have a touch screen.
	if (/Android|iPhone|iPad|CrOS/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1)) return null;
	if (/Windows/.test(ua)) return 'windows';
	if (/Mac/.test(ua)) return 'mac';
	if (/Linux/.test(ua)) return 'linux';
	return null;
}

const primary = document.getElementById('primary-download');
const platform = detectPlatform();

if (platform) {
	const { label, asset, note } = PLATFORMS[platform];
	primary.textContent = label;
	primary.href = document.querySelector(`#${platform} [data-asset="${asset}"]`).href;
	primary.dataset.asset = asset;
	document.getElementById('primary-note').textContent = note;
	document.getElementById(platform).open = true;
}

// Links such as #mac open the matching steps.
function openLinkedSteps() {
	const target = document.getElementById(location.hash.slice(1));
	if (target instanceof HTMLDetailsElement) target.open = true;
}
window.addEventListener('hashchange', openLinkedSteps);
openLinkedSteps();

async function useLatestRelease() {
	const response = await fetch('https://api.github.com/repos/becked/kithara/releases/latest');
	if (!response.ok) return;
	const release = await response.json();
	const find = (suffix) => release.assets.find((a) => a.name.endsWith(suffix));

	// Keep the built-in links unless the new release has every file.
	const links = [...document.querySelectorAll('[data-asset]')];
	if (!links.every((link) => find(link.dataset.asset))) return;

	for (const link of links) link.href = find(link.dataset.asset).browser_download_url;
	for (const el of document.querySelectorAll('[data-asset-name]')) el.textContent = find(el.dataset.assetName).name;
	for (const el of document.querySelectorAll('[data-version]')) el.textContent = release.tag_name.replace(/^v/, '');
}
useLatestRelease().catch(() => {});

const copy = document.getElementById('copy');
if (navigator.clipboard) {
	copy.hidden = false;
	copy.addEventListener('click', async () => {
		await navigator.clipboard.writeText(document.getElementById('brew').textContent);
		copy.textContent = 'Copied';
		setTimeout(() => (copy.textContent = 'Copy'), 2000);
	});
}
