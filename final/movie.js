const movieOptions = document.querySelector("#movie-options");
const pageTitle = document.querySelector("#page-title");
const movieContainer = document.querySelector("#movie-container");
const loadMoreButton = document.querySelector("#load-more");

const homeMovies = [
    "Home Movie One",
    "Home Movie Two",
    "Home Movie Three"
];

const theaterMovies = [
    "Theater Movie One",
    "Theater Movie Two",
    "Theater Movie Three",
    "Theater Movie Four",
    "Theater Movie Five"
];

const streamingMovies = [
    "Streaming Movie One",
    "Streaming Movie Two",
    "Streaming Movie Three",
    "Streaming Movie Four",
    "Streaming Movie Five",
    "Streaming Movie Six",
    "Streaming Movie Seven",
    "Streaming Movie Eight",
    "Streaming Movie Nine",
    "Streaming Movie Ten",
    "Streaming Movie Eleven",
    "Streaming Movie Twelve"
];

let streamingMovieCount = 10;

function displayMovies(movieList, numberToShow) {
    movieContainer.innerHTML = "";

    for (let i = 0; i < numberToShow; i++) {
        movieContainer.innerHTML += `
            <article>
                <div class="movie-poster">${movieList[i]}</div>
                <h3>${movieList[i]}</h3>
                <p>Movie information will go here.</p>
            </article>
        `;
    }
}

function updatePage() {
    if (movieOptions.value === "home") {
        pageTitle.textContent = "Top 3 Movies";
        displayMovies(homeMovies, 3);
        loadMoreButton.style.display = "none";
    }

    if (movieOptions.value === "theaters") {
        pageTitle.textContent = "Top 5 Movies in Theaters";
        displayMovies(theaterMovies, 5);
        loadMoreButton.style.display = "none";
    }

    if (movieOptions.value === "streaming") {
        pageTitle.textContent = "Top Streaming Movies";
        displayMovies(streamingMovies, streamingMovieCount);
        loadMoreButton.style.display = "block";
    }
}

movieOptions.addEventListener("change", updatePage);

loadMoreButton.addEventListener("click", function () {
    streamingMovieCount = streamingMovies.length;
    updatePage();
});

updatePage();