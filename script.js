// ===============================
// CONFIG
// ===============================

const API_KEY = "641d62a06e2e76227a14d013e3f242bb"; 
const BASE_URL = "https://api.openweathermap.org/data/2.5/";

// ===============================
// ELEMENTS
// ===============================

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const weatherCard = document.getElementById("weatherCard");
const forecastSection = document.getElementById("forecastSection");
const forecastContainer = document.getElementById("forecastContainer");
const loading = document.getElementById("loading");
const errorDiv = document.getElementById("error");
const themeToggle = document.getElementById("themeToggle");

// ===============================
// EVENT LISTENERS
// ===============================

searchBtn.addEventListener("click", () => {
    if (cityInput.value.trim() !== "") {
        fetchWeatherByCity(cityInput.value.trim());
    }
});

cityInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        searchBtn.click();
    }
});

locationBtn.addEventListener("click", getCurrentLocation);

themeToggle.addEventListener("click", toggleTheme);

// ===============================
// THEME TOGGLE
// ===============================

function toggleTheme() {
    document.body.classList.toggle("dark");

    const icon = themeToggle.querySelector("i");

    if (document.body.classList.contains("dark")) {
        icon.classList.remove("fa-moon");
        icon.classList.add("fa-sun");
        localStorage.setItem("theme", "dark");
    } else {
        icon.classList.remove("fa-sun");
        icon.classList.add("fa-moon");
        localStorage.setItem("theme", "light");
    }
}

function loadTheme() {
    const savedTheme = localStorage.getItem("theme");

    if (savedTheme === "dark") {
        document.body.classList.add("dark");
        themeToggle.querySelector("i").classList.replace("fa-moon", "fa-sun");
    }
}

loadTheme();

// ===============================
// FETCH WEATHER BY CITY
// ===============================

async function fetchWeatherByCity(city) {
    showLoading();
    try {
        const response = await fetch(
            `${BASE_URL}weather?q=${city}&appid=${API_KEY}&units=metric`
        );

        if (!response.ok) throw new Error("City not found");

        const data = await response.json();

        displayCurrentWeather(data);
        fetchForecast(city);

    } catch (err) {
        showError();
    }
}

// ===============================
// FETCH FORECAST
// ===============================

async function fetchForecast(city) {
    try {
        const response = await fetch(
            `${BASE_URL}forecast?q=${city}&appid=${API_KEY}&units=metric`
        );

        const data = await response.json();
        displayForecast(data);
        hideLoading();

    } catch (err) {
        showError();
    }
}

// ===============================
// GEOLOCATION
// ===============================

function getCurrentLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (position) => {
            const { latitude, longitude } = position.coords;
            fetchWeatherByCoords(latitude, longitude);
        });
    } else {
        alert("Geolocation not supported.");
    }
}

async function fetchWeatherByCoords(lat, lon) {
    showLoading();
    try {
        const response = await fetch(
            `${BASE_URL}weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
        );

        const data = await response.json();
        displayCurrentWeather(data);

        fetchForecast(data.name);

    } catch (err) {
        showError();
    }
}

// ===============================
// DISPLAY CURRENT WEATHER
// ===============================

function displayCurrentWeather(data) {
    document.getElementById("cityName").textContent =
        `${data.name}, ${data.sys.country}`;

    document.getElementById("temperature").textContent =
        `${Math.round(data.main.temp)}°C`;

    document.getElementById("description").textContent =
        data.weather[0].description;

    document.getElementById("wind").textContent =
        `${data.wind.speed} km/h`;

    document.getElementById("humidity").textContent =
        `${data.main.humidity}%`;

    document.getElementById("feelsLike").textContent =
        `${Math.round(data.main.feels_like)}°C`;

    document.getElementById("visibility").textContent =
        `${data.visibility / 1000} km`;

    const today = new Date();
    document.getElementById("date").textContent =
        today.toDateString();

    loadWeatherAnimation(data.weather[0].main);

    weatherCard.classList.remove("hidden");
    forecastSection.classList.remove("hidden");
    errorDiv.classList.add("hidden");
}

// ===============================
// DISPLAY FORECAST
// ===============================

function displayForecast(data) {
    forecastContainer.innerHTML = "";

    const dailyData = {};

    data.list.forEach(item => {
        const date = item.dt_txt.split(" ")[0];
        if (!dailyData[date]) {
            dailyData[date] = item;
        }
    });

    const dates = Object.keys(dailyData).slice(0, 5);

    dates.forEach(date => {
        const item = dailyData[date];

        const card = document.createElement("div");
        card.classList.add("forecast-card");

        const dayName = new Date(date).toLocaleDateString("en-US", {
            weekday: "short"
        });

        card.innerHTML = `
            <h4>${dayName}</h4>
            <p>${Math.round(item.main.temp)}°C</p>
            <p>${item.weather[0].main}</p>
        `;

        forecastContainer.appendChild(card);
    });
}

// ===============================
// LOTTIE WEATHER ANIMATION
// ===============================

function loadWeatherAnimation(condition) {
    const container = document.getElementById("weatherAnimation");
    container.innerHTML = "";

    let animationPath = "";

    switch (condition) {
        case "Clear":
            animationPath = "https://assets9.lottiefiles.com/packages/lf20_xlky4kvh.json";
            break;
        case "Clouds":
            animationPath = "https://assets9.lottiefiles.com/packages/lf20_trr3k5.json";
            break;
        case "Rain":
            animationPath = "https://assets9.lottiefiles.com/packages/lf20_jmBauI.json";
            break;
        case "Snow":
            animationPath = "https://assets9.lottiefiles.com/packages/lf20_t24tpvcu.json";
            break;
        default:
            animationPath = "https://assets9.lottiefiles.com/packages/lf20_xlky4kvh.json";
    }

    lottie.loadAnimation({
        container: container,
        renderer: "svg",
        loop: true,
        autoplay: true,
        path: animationPath
    });
}

// ===============================
// LOADING & ERROR
// ===============================

function showLoading() {
    loading.classList.remove("hidden");
    weatherCard.classList.add("hidden");
    forecastSection.classList.add("hidden");
    errorDiv.classList.add("hidden");
}

function hideLoading() {
    loading.classList.add("hidden");
}

function showError() {
    loading.classList.add("hidden");
    weatherCard.classList.add("hidden");
    forecastSection.classList.add("hidden");
    errorDiv.classList.remove("hidden");
}