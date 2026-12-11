const buttonId = 'tver-fullwidth-btn';
const playerClass = 'tver-full-width-mode';
const bodyClass = 'tver-full-width-active';
const playerHostSelector = '[class*="PlayerLayout_host__"]';
const episodePlayerSelector = '[class*="EpisodePlayer_container__"]';
const episodeSummarySelector = '[class*="EpisodeSummary_root__"]';

let activePlayer = null;

function findPlayer() {
  if (location.pathname.startsWith('/episodes/')) {
    const player = document.querySelector(episodePlayerSelector + ':has(video)');
    return player?.closest(playerHostSelector) ?? player;
  }

  for (const selector of [playerHostSelector, episodePlayerSelector, '.video-js']) {
    const player = document.querySelector(selector + ':has(video)');
    if (player) return player;
  }

  return document.querySelector('video')?.parentElement ?? null;
}

function syncButton() {
  if (activePlayer && !activePlayer.isConnected) deactivateFullWidth();

  const isEpisode = location.pathname.startsWith('/episodes/');
  const existingButton = document.getElementById(buttonId);
  const summary = isEpisode ? document.querySelector(episodeSummarySelector) : null;
  if (isEpisode && !summary) {
    existingButton?.remove();
    return;
  }
  if (existingButton && (!isEpisode || existingButton.parentElement === summary)) return;

  const player = findPlayer();
  if (!player) return;

  const button = existingButton ?? createButton();
  if (summary) {
    summary.prepend(button);
  } else {
    player.after(button);
  }
}

function createButton() {
  const button = document.createElement('button');
  button.id = buttonId;
  button.type = 'button';
  button.textContent = '⛶ ブラウザ幅いっぱいに表示';
  button.addEventListener('click', (event) => {
    event.stopPropagation();
    toggleFullWidth();
  });

  return button;
}

function deactivateFullWidth() {
  activePlayer.classList.remove(playerClass);
  document.body.classList.remove(bodyClass);
  activePlayer = null;
}

function toggleFullWidth() {
  if (activePlayer) {
    deactivateFullWidth();
    return;
  }

  const player = findPlayer();
  if (!player) return;

  activePlayer = player;
  activePlayer.classList.add(playerClass);
  document.body.classList.add(bodyClass);
}

syncButton();
new MutationObserver(syncButton).observe(document.body, { childList: true, subtree: true });

document.addEventListener('click', (event) => {
  if (activePlayer && !event.target.closest?.('#' + buttonId)) deactivateFullWidth();
}, true);

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && activePlayer) deactivateFullWidth();
});

chrome.runtime.onMessage.addListener((request) => {
  if (request.action === 'toggle') toggleFullWidth();
});
