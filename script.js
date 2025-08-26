let currentSongIndex = 0;
let songs = [];
let audio = new Audio();
let isPlaying = false;

// Get DOM elements
const playBtn = document.querySelector('.songbuttons img[src="play.svg"]');
const prevBtn = document.querySelector('.songbuttons img[src="left.svg"]');
const nextBtn = document.querySelector('.songbuttons img[src="right.svg"]');
const songInfo = document.querySelector(".songinfo");
const songListContainer = document.querySelector(".song-items");

// Fetch songs from local server
async function getSongs() {
  try {
    const res = await fetch("http://127.0.0.1:5500/mp/");
    const html = await res.text();
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = html;

    const links = tempDiv.getElementsByTagName("a");
    for (let link of links) {
      if (link.href.endsWith(".mp3")) {
        songs.push(link.href);
      }
    }
  } catch (err) {
    console.error("Failed to load songs:", err);
  }
}

// Load a song into audio player
function loadSong(index) {
  audio.src = songs[index];
  songInfo.innerText = decodeURIComponent(songs[index].split("/").pop());
  audio.load();
  updatePlayButtons();
}

// Play the current song
function playSong() {
  audio.play().then(() => {
    isPlaying = true;
    updatePlayButtons();
  });
}

// Pause the current song
function pauseSong() {
  audio.pause();
  isPlaying = false;
  updatePlayButtons();
}

// Toggle play/pause
function togglePlayPause() {
  if (!songs.length) return;
  isPlaying ? pauseSong() : playSong();
}

// Play next song
function playNext() {
  currentSongIndex = (currentSongIndex + 1) % songs.length;
  loadSong(currentSongIndex);
  playSong();
}

// Play previous song
function playPrev() {
  currentSongIndex = (currentSongIndex - 1 + songs.length) % songs.length;
  loadSong(currentSongIndex);
  playSong();
}

// Update all play/pause icons
function updatePlayButtons() {
  // Update global button
  playBtn.src = isPlaying ? "pause.svg" : "play.svg";

  // Update song list buttons
  const allPlayBtns = document.querySelectorAll(".play-btn img");
  allPlayBtns.forEach((img, idx) => {
    img.src = idx === currentSongIndex && isPlaying ? "pause.svg" : "play.svg";
  });
}

// Initialize and generate song list
async function main() {
  await getSongs();

  if (songs.length > 0) {
    loadSong(currentSongIndex);

    // Create song list
    songs.forEach((url, index) => {
      const fileName = decodeURIComponent(url.split("/").pop());
      const li = document.createElement("li");
      li.className = "song";
      li.innerHTML = `
        <img src="music-icon.svg" class="song-icon" />
        <div class="song-details">
          <span class="song-name">${fileName}</span>
          <span class="artist-name">Unknown Artist</span>
        </div>
        <button class="play-btn" data-index="${index}">
          <img src="play.svg" />
        </button>
      `;
      songListContainer.appendChild(li);
    });

    // Attach event listeners to each song play button
    document.querySelectorAll(".play-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const idx = parseInt(e.currentTarget.getAttribute("data-index"));
        if (idx !== currentSongIndex) {
          currentSongIndex = idx;
          loadSong(currentSongIndex);
          playSong();
        } else {
          togglePlayPause();
        }
      });
    });

    // Auto play next song when current ends
    audio.addEventListener("ended", playNext);
  }
}

// Global control buttons
playBtn.addEventListener("click", togglePlayPause);
nextBtn.addEventListener("click", playNext);
prevBtn.addEventListener("click", playPrev);

// Run
main();
