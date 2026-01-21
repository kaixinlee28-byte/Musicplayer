let player;
let currentIndex = -1;
let progressInterval;

// Manual playlist
const songs = [
  { title: " Willful", id: "_iJYGxTZbK0" },
  { title: "平行時間的秘密" , id:"SkCo2o-s0cw"},
  { title: "告白画面" , id:"dTgMAJe4Lrg"},
  { title: "像晴天像雨天" , id:"sT-wpjhYy-0"}

];

// Build playlist UI
const playlist = document.getElementById("playlist");
songs.forEach((song, index) => {
  const div = document.createElement("div");
  div.className = "song";
  div.textContent = song.title;
  div.onclick = () => playSong(index);
  playlist.appendChild(div);
});

// YouTube API ready
function onYouTubeIframeAPIReady() {
  player = new YT.Player('player', {
    videoId: '',
    playerVars: { controls: 0 },
    events: { onStateChange: onPlayerStateChange }
  });
}

// Play a song
function playSong(index) {
  currentIndex = index;
  player.loadVideoById(songs[index].id);
  updateUI();
  document.getElementById("nowTitle").textContent = songs[index].title;
}

// Update playlist UI
function updateUI() {
  document.querySelectorAll(".song").forEach((el, i) => {
    el.classList.toggle("active", i === currentIndex);
  });
}

// Play / Pause
function playPause() {
  if (!player) return;
  const state = player.getPlayerState();
  state === YT.PlayerState.PLAYING ? player.pauseVideo() : player.playVideo();
}

// Next / Previous / Shuffle
function nextSong() {
  if (currentIndex === -1) return;
  currentIndex = (currentIndex + 1) % songs.length;
  playSong(currentIndex);
}

function prevSong() {
  if (currentIndex === -1) return;
  currentIndex = (currentIndex - 1 + songs.length) % songs.length;
  playSong(currentIndex);
}

function shuffleSong() {
  const random = Math.floor(Math.random() * songs.length);
  playSong(random);
}

// YouTube State Change
function onPlayerStateChange(event) {
  if (event.data === YT.PlayerState.ENDED) {
    nextSong();
  }

  if (event.data === YT.PlayerState.PLAYING) {
    startProgressBar();
  }
}

// Progress bar updater
function startProgressBar() {
  clearInterval(progressInterval);
  progressInterval = setInterval(() => {
    if (!player || currentIndex === -1) return;

    const total = player.getDuration();
    const current = player.getCurrentTime();
    if (!total) return;

    document.getElementById("progress").style.width = (current / total) * 100 + "%";
    document.getElementById("current").textContent = formatTime(current);
    document.getElementById("duration").textContent = formatTime(total);
  }, 500);
}

// Format seconds → m:ss
function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0"+s : s}`;
}

// Click-to-seek
function seek(e) {
  const bar = e.currentTarget;
  const percent = e.offsetX / bar.offsetWidth;
  const duration = player.getDuration();
  player.seekTo(duration * percent, true);
}
fetch("songs.json")
  .then(res => res.json())
  .then(songs => {
    const playlist = document.getElementById("playlist");

    songs.forEach(song => {
      const div = document.createElement("div");
      div.innerHTML = `
        <p>${song.title} - ${song.artist}</p>
        <audio controls src="${song.url}"></audio>
      `;
      playlist.appendChild(div);
    });
  });
