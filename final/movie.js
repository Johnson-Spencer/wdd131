const movieOptions = document.querySelector("#movie-options");
const pageTitle = document.querySelector("#page-title");
const movieContainer = document.querySelector("#movie-container");
const loadMoreButton = document.querySelector("#load-more");

async function getHomeMovies() {
    const url =
        `https://api.themoviedb.org/3/discover/movie?api_key=${API_KEY}` +
        `&language=en-US` +
        `&region=US` +
        `&with_original_language=en` +
        `&sort_by=popularity.desc` +
        `&page=1`;

    const response = await fetch(url);
    const data = await response.json();

    displayMovies(data.results.slice(0, 3));
}

async function getTheaterMovies() {
    const today = new Date();

    const pastDate = new Date();
    pastDate.setDate(today.getDate() - 30);

    const futureDate = new Date();
    futureDate.setDate(today.getDate() + 60);

    const nowPlayingUrl =
        `https://api.themoviedb.org/3/movie/now_playing?api_key=${API_KEY}` +
        `&language=en-US` +
        `&region=US` +
        `&page=1`;

    const nowPlayingResponse = await fetch(nowPlayingUrl);
    const nowPlayingData = await nowPlayingResponse.json();

    let theaterMovies = nowPlayingData.results
        .filter(function (movie) {
            return (
                movie.release_date >= formatAPIDate(pastDate) &&
                movie.release_date <= formatAPIDate(today)
            );
        })
        .sort(function (movieA, movieB) {
            return new Date(movieB.release_date) -
                   new Date(movieA.release_date);
        })
        .slice(0, 10);

    if (theaterMovies.length < 10) {
        const upcomingUrl =
            `https://api.themoviedb.org/3/discover/movie?api_key=${API_KEY}` +
            `&language=en-US` +
            `&region=US` +
            `&with_original_language=en` +
            `&release_date.gte=${formatAPIDate(today)}` +
            `&release_date.lte=${formatAPIDate(futureDate)}` +
            `&with_release_type=2|3` +
            `&sort_by=popularity.desc`;

        const upcomingResponse = await fetch(upcomingUrl);
        const upcomingData = await upcomingResponse.json();

        const theaterMovieIds = theaterMovies.map(function (movie) {
            return movie.id;
        });

        const upcomingMovies = upcomingData.results
            .filter(function (movie) {
                return !theaterMovieIds.includes(movie.id);
            })
            .slice(0, 10 - theaterMovies.length)
            .map(function (movie) {
                movie.isComingSoon = true;
                return movie;
            });

        theaterMovies = theaterMovies.concat(upcomingMovies);
    }

    displayMovies(theaterMovies);
}

async function getStreamingMovies() {
    const streamingUrl =
        `https://api.themoviedb.org/3/discover/movie?api_key=${API_KEY}` +
        `&language=en-US` +
        `&region=US` +
        `&with_original_language=en` +
        `&watch_region=US` +
        `&with_watch_monetization_types=flatrate|free|ads` +
        `&sort_by=popularity.desc` +
        `&page=1`;

    const response = await fetch(streamingUrl);
    const data = await response.json();

    const streamingMovies = data.results
        .slice(0, 10)
        .map(function (movie) {
            movie.isStreaming = true;
            return movie;
        });

    displayMovies(streamingMovies);
}

async function getMovieDetails(movieId) {
    const url =
        `https://api.themoviedb.org/3/movie/${movieId}` +
        `?api_key=${API_KEY}` +
        `&language=en-US` +
        `&append_to_response=release_dates,watch/providers`;

    const response = await fetch(url);

    return await response.json();
}

async function displayMovies(movieList) {
    movieContainer.innerHTML = "";

    for (let movie of movieList) {
        const movieDetails = await getMovieDetails(movie.id);

        const movieRating = getUSRating(movieDetails);

        const genres = movieDetails.genres
            .map(function (genre) {
                return genre.name;
            })
            .join(", ");

        const description =
            movie.overview || "No description available.";

        let posterImage = movie.title;

        if (movie.poster_path) {
            posterImage = `
                <img
                    src="https://image.tmdb.org/t/p/w500${movie.poster_path}"
                    alt="Poster for ${movie.title}"
                >
            `;
        }

        let comingSoonText = "";

        if (movie.isComingSoon) {
            comingSoonText = "<p>Coming Soon</p>";
        }

        let streamingText = "";

        if (movie.isStreaming) {
            const providers =
                getUSStreamingProviders(movieDetails);

            streamingText =
                `<p>Streaming on: ${providers}</p>`;
        }

        movieContainer.innerHTML += `
            <article>
                <div class="movie-poster">
                    ${posterImage}
                </div>

                <h3>${movie.title}</h3>

                ${comingSoonText}

                <p>Rating: ${movieRating}</p>
                <p>Genre: ${genres}</p>

                ${streamingText}

                <p class="movie-description">
                    ${description}
                </p>

                <button class="description-button" type="button">
                    More
                </button>

                <p>
                    Release date:
                    ${formatDate(movie.release_date)}
                </p>
            </article>
        `;
    }

    addDescriptionButtons();
}

function addDescriptionButtons() {
    const descriptionButtons =
        document.querySelectorAll(".description-button");

    descriptionButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            const description = button.previousElementSibling;

            description.classList.toggle("expanded");

            if (description.classList.contains("expanded")) {
                button.textContent = "Less";
            } else {
                button.textContent = "More";
            }
        });
    });
}

function getUSRating(movieDetails) {
    if (!movieDetails.release_dates) {
        return "NR";
    }

    const unitedStates = movieDetails.release_dates.results.find(
        function (country) {
            return country.iso_3166_1 === "US";
        }
    );

    if (!unitedStates) {
        return "NR";
    }

    const rating = unitedStates.release_dates.find(
        function (release) {
            return release.certification !== "";
        }
    );

    if (!rating) {
        return "NR";
    }

    return rating.certification;
}

function getUSStreamingProviders(movieDetails) {
    const watchProviders =
        movieDetails["watch/providers"];

    if (
        !watchProviders ||
        !watchProviders.results ||
        !watchProviders.results.US
    ) {
        return "Service not listed";
    }

    const unitedStates = watchProviders.results.US;

    let providers = [];

    if (unitedStates.flatrate) {
        providers = providers.concat(unitedStates.flatrate);
    }

    if (unitedStates.free) {
        providers = providers.concat(unitedStates.free);
    }

    if (unitedStates.ads) {
        providers = providers.concat(unitedStates.ads);
    }

    const providerNames = providers.map(function (provider) {
        return provider.provider_name;
    });

    const uniqueNames = [...new Set(providerNames)];

    if (uniqueNames.length === 0) {
        return "Service not listed";
    }

    return uniqueNames.join(", ");
}

function formatDate(movieDate) {
    if (!movieDate) {
        return "Unknown";
    }

    const date = new Date(movieDate + "T00:00:00");

    return date.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric"
    });
}

function formatAPIDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

movieOptions.addEventListener("change", function () {
    if (movieOptions.value === "home") {
        pageTitle.textContent = "Top 3 Movies";
        loadMoreButton.style.display = "none";

        getHomeMovies();
    }

    if (movieOptions.value === "theaters") {
        pageTitle.textContent = "Top 10 Movies in U.S. Theaters";
        loadMoreButton.style.display = "none";

        movieContainer.innerHTML =
            "<p>Loading theater movies...</p>";

        getTheaterMovies();
    }

    if (movieOptions.value === "streaming") {
        pageTitle.textContent = "Top 10 Streaming Movies";
        loadMoreButton.style.display = "none";

        movieContainer.innerHTML =
            "<p>Loading streaming movies...</p>";

        getStreamingMovies();
    }
});

getHomeMovies();