const STORAGE_KEY = "songs";
const form = document.getElementById("song-form");
const songList = document.getElementById("song-list");


function getSongs() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
}

function saveSongs(title, artist) {
    const songs =getSongs();
    const song = {
        id: "song-" + Date.now(),
        title,
        artist
    };

    songs.push(song);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(songs));
}

function removeSongs(id) {
    const songs = getSongs().filter((song) => song.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(songs));
    renderSongs();
}

function renderSongs() {
    const songs = getSongs();
    let html = "";

    songs.forEach((song) => {
        html +=`
        <li>${song.title} -- ${song.artist} <button type='button' id=${song.id}>Remove</button>
        </li>
        `
});

    songList.innerHTML = html;

    songs.forEach((song) => {
        const btn =document.getElementById(song.id);
        btn.addEventListener("click", () => {removeSongs(song.id)});
    })
}


form.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("title").value;
    const artist = document.getElementById("artist").value;

    saveSongs(title, artist);
    renderSongs();
    form.reset();
})




