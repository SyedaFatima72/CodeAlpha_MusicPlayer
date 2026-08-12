class MusicPlayer {
    constructor() {
        this.API_KEY = 'b67186e7';
        this.songs = [];
        this.currentIndex = 0;
        this.isPlaying = false;
        this.isShuffled = false;
        this.isRepeated = false;
        this.audio = new Audio();
        this.isManualSkip = false;
        
        this.playBtn = document.getElementById('playBtn');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.shuffleBtn = document.getElementById('shuffleBtn');
        this.repeatBtn = document.getElementById('repeatBtn');
        this.progressBar = document.getElementById('progressBar');
        this.volumeBar = document.getElementById('volumeBar');
        this.currentTimeDisplay = document.getElementById('currentTime');
        this.durationDisplay = document.getElementById('duration');
        this.songTitle = document.getElementById('songTitle');
        this.artistName = document.getElementById('artistName');
        this.albumArt = document.getElementById('albumArt');
        this.playlist = document.getElementById('playlist');

        this.init();
        this.fetchSongs();
    }

    async fetchSongs() {
        try {
            const url = `https://api.jamendo.com/v3.0/tracks/?client_id=${this.API_KEY}&format=json&limit=20&include=musicinfo`;
            const response = await fetch(url);
            const data = await response.json();
            
            if (data.results && data.results.length > 0) {
                this.songs = data.results.map(track => ({
                    id: track.id,
                    title: track.name,
                    artist: track.artist_name,
                    duration: track.duration || 180,
                    file: track.audio,
                    cover: track.image || 'https://picsum.photos/seed/music/300/300'
                }));
                
                this.populatePlaylist();
                this.loadSong(0);
            } else {
                this.showError('No songs found');
            }
        } catch (error) {
            console.error('Error fetching songs:', error);
            this.showError('Failed to load songs. Please refresh.');
        }
    }

    showError(message) {
        this.songTitle.textContent = 'Error';
        this.artistName.textContent = message;
        this.playlist.innerHTML = `<li style="text-align:center; color:rgba(255,255,255,0.3); padding:20px;">${message}</li>`;
    }

    populatePlaylist() {
        this.playlist.innerHTML = '';
        this.songs.forEach((song, index) => {
            const li = document.createElement('li');
            li.className = 'playlist-item';
            li.dataset.index = index;
            li.innerHTML = `
                <span class="song-name">${song.title}</span>
                <span class="song-artist">${song.artist}</span>
            `;
            li.addEventListener('click', () => {
                this.isManualSkip = true;
                this.playSong(index);
            });
            this.playlist.appendChild(li);
        });
        // Update active state after populating
        this.updatePlaylistActive();
    }

    loadSong(index) {
        const song = this.songs[index];
        if (!song) return;
        
        this.songTitle.textContent = song.title;
        this.artistName.textContent = song.artist;
        this.albumArt.src = song.cover;
        this.audio.src = song.file;
        this.audio.load();
        
        // Update playlist active immediately
        this.currentIndex = index;
        this.updatePlaylistActive();
        
        if (song.duration) {
            this.durationDisplay.textContent = this.formatTime(song.duration);
        } else {
            this.durationDisplay.textContent = '0:00';
        }
        
        this.currentTimeDisplay.textContent = '0:00';
        this.progressBar.value = 0;
        this.isPlaying = false;
        this.playBtn.textContent = '▶';
        this.isManualSkip = false;
    }

    playSong(index) {
        if (index === this.currentIndex && this.isPlaying) {
            this.togglePlay();
            return;
        }
        this.loadSong(index);
        this.audio.play();
        this.isPlaying = true;
        this.playBtn.textContent = '⏸';
        // Double-check active state after play
        this.updatePlaylistActive();
    }

    togglePlay() {
        if (this.isPlaying) {
            this.audio.pause();
            this.playBtn.textContent = '▶';
            this.isPlaying = false;
        } else {
            this.audio.play();
            this.playBtn.textContent = '⏸';
            this.isPlaying = true;
        }
    }

    prevSong() {
        this.isManualSkip = true;
        if (this.isShuffled) {
            this.playRandomSong();
            return;
        }
        const prevIndex = (this.currentIndex - 1 + this.songs.length) % this.songs.length;
        this.playSong(prevIndex);
    }

    nextSong() {
        this.isManualSkip = true;
        if (this.isShuffled) {
            this.playRandomSong();
            return;
        }
        const nextIndex = (this.currentIndex + 1) % this.songs.length;
        this.playSong(nextIndex);
    }

    playRandomSong() {
        let randomIndex;
        do {
            randomIndex = Math.floor(Math.random() * this.songs.length);
        } while (randomIndex === this.currentIndex && this.songs.length > 1);
        this.playSong(randomIndex);
    }

    toggleShuffle() {
        this.isShuffled = !this.isShuffled;
        this.shuffleBtn.style.color = this.isShuffled ? '#a78bfa' : 'rgba(255,255,255,0.6)';
        this.shuffleBtn.style.transform = this.isShuffled ? 'scale(1.1)' : 'scale(1)';
    }

    toggleRepeat() {
        this.isRepeated = !this.isRepeated;
        this.repeatBtn.style.color = this.isRepeated ? '#a78bfa' : 'rgba(255,255,255,0.6)';
        this.repeatBtn.style.transform = this.isRepeated ? 'scale(1.1)' : 'scale(1)';
    }

    handleSongEnd() {
        if (this.isPlaying && !this.isManualSkip) {
            if (this.isRepeated) {
                this.audio.currentTime = 0;
                this.audio.play();
            } else if (this.isShuffled) {
                this.playRandomSong();
            } else {
                this.nextSong();
            }
        }
    }

    updateProgress() {
        if (this.audio.duration && !isNaN(this.audio.duration)) {
            const progress = (this.audio.currentTime / this.audio.duration) * 100;
            this.progressBar.value = progress;
            this.currentTimeDisplay.textContent = this.formatTime(this.audio.currentTime);
        }
    }

    setDuration() {
        if (this.audio.duration && !isNaN(this.audio.duration)) {
            this.durationDisplay.textContent = this.formatTime(this.audio.duration);
        }
    }

    seekProgress(e) {
        if (this.audio.duration) {
            const seekTime = (e.target.value / 100) * this.audio.duration;
            this.audio.currentTime = seekTime;
        }
    }

    setVolume(e) {
        const volume = e.target.value / 100;
        this.audio.volume = volume;
    }

    // ----- FIXED: Active playlist item update -----
    updatePlaylistActive() {
        const items = this.playlist.querySelectorAll('.playlist-item');
        items.forEach((item, index) => {
            // Remove active class from all items
            item.classList.remove('active');
            // Add active class only to current song
            if (index === this.currentIndex) {
                item.classList.add('active');
                // Auto-scroll to active song
                item.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            }
        });
        
        // Debug: Log current index
        console.log(`🎵 Current song index: ${this.currentIndex}`);
        console.log(`📝 Active playlist item: ${this.currentIndex + 1}`);
    }

    formatTime(seconds) {
        if (!seconds || isNaN(seconds) || !isFinite(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    init() {
        this.playBtn.addEventListener('click', () => this.togglePlay());
        this.prevBtn.addEventListener('click', () => this.prevSong());
        this.nextBtn.addEventListener('click', () => this.nextSong());
        this.shuffleBtn.addEventListener('click', () => this.toggleShuffle());
        this.repeatBtn.addEventListener('click', () => this.toggleRepeat());
        this.progressBar.addEventListener('input', (e) => this.seekProgress(e));
        this.volumeBar.addEventListener('input', (e) => this.setVolume(e));
        this.audio.addEventListener('timeupdate', () => this.updateProgress());
        this.audio.addEventListener('loadedmetadata', () => this.setDuration());
        this.audio.addEventListener('ended', () => this.handleSongEnd());
        
        this.audio.addEventListener('error', (e) => {
            console.error('Audio error:', e);
            if (this.isPlaying) {
                this.nextSong();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === ' ') {
                e.preventDefault();
                this.togglePlay();
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                this.nextSong();
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                this.prevSong();
            }
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new MusicPlayer();
});