console.log("Welcome to spotify");

//initialize the Variable
let songIndex = 0;
let audioElement = new Audio('songs/1.mp3');
audioElement.addEventListener('loadeddata', () => {
    console.log('Audio loaded successfully');
});
audioElement.addEventListener('error', (e) => {
    console.log('Audio load error:', e);
});
let masterPlay = document.getElementById('masterPlay');
let myProgressBar = document.getElementById('myProgressBar');
let container = document.querySelector('.container');
let masterSongName = document.getElementById('masterSongName');
let currentTimeText = document.getElementById('currentTime');
let totalTimeText = document.getElementById('totalTime');

console.log('masterPlay element:', masterPlay);
let gif = document.getElementById('gif');
let songItems = Array.from(document.getElementsByClassName('songItem'));

const formatTime = (seconds) => {
    if (isNaN(seconds) || seconds === Infinity) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

let songs =[
    {songName: "Dharia - Sugar & Brownies", filePath: "songs/1.mp3", coverPath: "covers/1.jpg"},
    {songName: "Broken Angel Arash Feat", filePath: "songs/2.mp3", coverPath: "covers/2.jpg"},
    {songName: "Headlights - Alok & alan Walker", filePath: "songs/3.mp3", coverPath: "covers/3.jpg"},
    {songName: "David Guetta - Hey Mama (REMIX)", filePath: "songs/4.mp3", coverPath: "covers/4.jpg"},
    {songName: "Alan Walker - Faded", filePath: "songs/5.mp3", coverPath: "covers/5.jpg"},
    {songName: "Bilionera - Otilia-song", filePath: "songs/6.mp3", coverPath: "covers/6.jpg"},
    {songName: "let-me-sown_img", filePath: "songs/7.mp3", coverPath: "covers/7.jpg"},
    {songName: "Safari Serena", filePath: "songs/8.mp3", coverPath: "covers/8.jpg"},
    {songName: "No Lie - Sean Paul", filePath: "songs/9.mp3", coverPath: "covers/9.jpg"},
   
]

songItems.forEach((element, i)=>{
    console.log(element, i);
    element.getElementsByTagName("img")[0].src = songs[i].coverPath;
    element.getElementsByClassName("songName")[0].innerText = songs[i].songName;
    const durationElement = element.querySelector('.timestamp .duration');
    if (durationElement) {
        durationElement.innerText = '00:00';
    }

    const previewAudio = new Audio(songs[i].filePath);
    previewAudio.addEventListener('loadedmetadata', () => {
        if (durationElement) {
            durationElement.innerText = formatTime(previewAudio.duration);
        }
    });
    previewAudio.addEventListener('error', (e) => {
        console.warn('Cannot load duration for', songs[i].filePath, e);
    });
})
// audioElement.play();

const playAudio = async () => {
    try {
        await audioElement.play();
        masterPlay.classList.replace('fa-play-circle', 'fa-pause-circle');
        gif.style.opacity = 1;
        container.classList.add('playing');
        setActiveSongIcon(songIndex);
    } catch(err) {
        console.error('Unable to play audio:', err);
    }
};

const pauseAudio = () => {
    audioElement.pause();
    masterPlay.classList.replace('fa-pause-circle', 'fa-play-circle');
    gif.style.opacity = 0;
    container.classList.remove('playing');
    makeAllPlays();
};

const togglePlayback = async () => {
    if (audioElement.paused) {
        await playAudio();
    } else {
        pauseAudio();
    }
};

masterPlay.addEventListener('click', async ()=>{
    console.log('Play button clicked — paused:', audioElement.paused, 'currentTime:', audioElement.currentTime);
    await togglePlayback();
})

// listen to Events
const updateTimeDisplay = () => {
    if (currentTimeText) {
        currentTimeText.innerText = formatTime(audioElement.currentTime);
    }
    if (totalTimeText) {
        totalTimeText.innerText = formatTime(audioElement.duration || 0);
    }
};

audioElement.addEventListener('timeupdate', ()=>{
    if (!audioElement.duration || isNaN(audioElement.duration)) return;
    let progress = parseInt((audioElement.currentTime / audioElement.duration)*100);
    myProgressBar.value = progress;
    updateTimeDisplay();
})

audioElement.addEventListener('loadedmetadata', ()=>{
    if (!isNaN(audioElement.duration) && audioElement.duration > 0) {
        myProgressBar.value = 0;
        updateTimeDisplay();
    }
})

const seekAudio = () => {
    if (!audioElement.duration || isNaN(audioElement.duration) || audioElement.duration === 0) return;
    audioElement.currentTime = myProgressBar.value * audioElement.duration / 100;
    updateTimeDisplay();
};

myProgressBar.addEventListener('input', seekAudio);
myProgressBar.addEventListener('change', seekAudio);

// Auto-play next song when current song ends
const loadAndPlaySong = async () => {
    audioElement.src = songs[songIndex].filePath;
    masterSongName.innerText = songs[songIndex].songName;
    audioElement.currentTime = 0;
    await playAudio();
};

const playNextSong = async () => {
    songIndex = songIndex >= songs.length - 1 ? 0 : songIndex + 1;
    await loadAndPlaySong();
};

const playPreviousSong = async () => {
    songIndex = songIndex <= 0 ? 0 : songIndex - 1;
    await loadAndPlaySong();
};

audioElement.addEventListener('ended', async ()=>{
    await playNextSong();
})

const makeAllPlays = ()=>{
    Array.from(document.getElementsByClassName('songItemPlay')).forEach((element) =>{
        element.classList.remove('fa-pause-circle');
        element.classList.add('fa-play-circle');
    })
}

const setActiveSongIcon = (index) => {
    makeAllPlays();
    const icon = document.getElementById(index.toString());
    if(icon) {
        icon.classList.remove('fa-play-circle');
        icon.classList.add('fa-pause-circle');
    }
}

Array.from(document.getElementsByClassName('songItemPlay')).forEach((element)=>{
    element.addEventListener('click', async (e)=>{
        makeAllPlays();
        songIndex = parseInt(e.target.id);
        e.target.classList.remove('fa-play-circle');
        e.target.classList.add('fa-pause-circle');
        audioElement.src = songs[songIndex].filePath;
        masterSongName.innerText = songs[songIndex].songName;
        audioElement.currentTime = 0;
        try {
            await audioElement.play();
            gif.style.opacity = 1;
            masterPlay.classList.remove('fa-play-circle');
            masterPlay.classList.add('fa-pause-circle');
            container.classList.add('playing');
        } catch(err) {
            console.error('Unable to play selected song:', err);
        }
    })
})

document.getElementById('next').addEventListener('click', async ()=>{
    await playNextSong();
})

document.getElementById('previous').addEventListener('click', async ()=>{
    await playPreviousSong();
})

document.addEventListener('keydown', async (event) => {
    if (event.target.matches('input, textarea, [contenteditable]')) return;
    const key = event.code;
    if (key === 'Space') {
        event.preventDefault();
        await togglePlayback();
    } else if (key === 'ArrowRight' || key === 'KeyN') {
        event.preventDefault();
        await playNextSong();
    } else if (key === 'ArrowLeft' || key === 'KeyP') {
        event.preventDefault();
        await playPreviousSong();
    }
})
