const buttonId = 'tver-fullwidth-btn';
const playerClass = 'tver-full-width-mode';
const bodyClass = 'tver-full-width-active';
const playerHostSelector = '[class*="PlayerLayout_host__"]';
const episodePlayerSelector = '[class*="EpisodePlayer_container__"]';
const titleSelector = '[class*="EpisodeSummary_title__"], [class*="EpisodeDescription_seriesTitle"]';

let activePlayer = null;

function findPlayer() {
  for (const selector of [playerHostSelector, episodePlayerSelector, '.video-js']) {
    const player = document.querySelector(selector + ':has(video)');
    if (player) return player;
  }

  return document.querySelector('video')?.parentElement ?? null;
}

function syncButton() {
  if (activePlayer && !activePlayer.isConnected) deactivateFullWidth();
  if (document.getElementById(buttonId)) return;

  const player = findPlayer();
  if (!player) return;

  const button = document.createElement('button');
  button.id = buttonId;
  button.type = 'button';
  button.textContent = '⛶ ブラウザ幅いっぱいに表示';
  button.addEventListener('click', (event) => {
    event.stopPropagation();
    toggleFullWidth();
  });

  const title = document.querySelector(titleSelector);
  if (title) {
    title.before(button);
  } else {
    player.after(button);
  }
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
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && activePlayer) deactivateFullWidth();
});

chrome.runtime.onMessage.addListener((request) => {
  if (request.action === 'toggle') toggleFullWidth();
});
