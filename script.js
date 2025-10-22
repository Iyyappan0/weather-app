const API_KEY = "780c3a6d4751071455cef4966f16533f"; // replace

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const geoBtn = document.getElementById("geoBtn");
const dateHighlight = document.getElementById("dateHighlight");
const analogClock = document.getElementById("analogClock");
const suggestionsDiv = document.getElementById("suggestions");

const weatherCard = document.querySelector(".weatherCard");
const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const windCompass = document.getElementById("windCompass");
const weatherIcon = document.getElementById("weatherIcon");
const forecastContainer = document.getElementById("forecastContainer");
const backgroundEffects = document.getElementById("backgroundEffects");

// -------- ANALOG CLOCK ----------
function drawClock() {
  const ctx = analogClock.getContext("2d");
  const radius = analogClock.width / 2;
  ctx.clearRect(0, 0, analogClock.width, analogClock.height);
  ctx.translate(radius, radius);
  const now = new Date();
  let hour = now.getHours() % 12;
  let min = now.getMinutes();
  let sec = now.getSeconds();

  ctx.beginPath();
  ctx.arc(0, 0, radius - 5, 0, 2 * Math.PI);
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.fill();

  ctx.save();
  ctx.rotate(((hour + min / 60) * 30 * Math.PI) / 180);
  ctx.strokeStyle = "yellow";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -radius * 0.5);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.rotate(((min + sec / 60) * 6 * Math.PI) / 180);
  ctx.strokeStyle = "white";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -radius * 0.7);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.rotate((sec * 6 * Math.PI) / 180);
  ctx.strokeStyle = "red";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -radius * 0.8);
  ctx.stroke();
  ctx.restore();

  ctx.translate(-radius, -radius);
}
setInterval(drawClock, 1000);
drawClock();

// -------- DATE ----------
function updateDate() {
  const now = new Date();
  const options = {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  };
  dateHighlight.textContent = now.toLocaleString("en-GB", options);
}
setInterval(updateDate, 60000);
updateDate();

// -------- CITY SUGGESTIONS ----------
const cityList = [
  "Chennai",
  "Coimbatore",
  "Madurai",
  "Bangalore",
  "Mumbai",
  "Delhi",
  "Hyderabad",
  "Kolkata",
  "Pune",
];
cityInput.addEventListener("input", () => {
  const val = cityInput.value.toLowerCase();
  suggestionsDiv.innerHTML = "";
  if (val === "") {
    suggestionsDiv.style.display = "none";
    return;
  }
  cityList
    .filter((c) => c.toLowerCase().startsWith(val))
    .forEach((c) => {
      const div = document.createElement("div");
      div.textContent = c;
      div.addEventListener("click", () => {
        cityInput.value = c;
        suggestionsDiv.style.display = "none";
      });
      suggestionsDiv.appendChild(div);
    });
  suggestionsDiv.style.display = "block";
});

// -------- WEATHER ----------
searchBtn.addEventListener("click", getWeather);
cityInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") getWeather();
});
geoBtn.addEventListener("click", () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition((pos) => {
      getWeatherByCoords(pos.coords.latitude, pos.coords.longitude);
    });
  } else alert("Geo not supported");
});

function getWeather() {
  const city = cityInput.value.trim();
  if (!city) return alert("Enter city");
  fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
  )
    .then((res) => res.json())
    .then((data) => {
      if (data.cod === "404") alert("City not found");
      else showWeather(data);
    })
    .catch(() => alert("Error fetching"));
}

function getWeatherByCoords(lat, lon) {
  fetch(
    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
  )
    .then((res) => res.json())
    .then((data) => showWeather(data))
    .catch(() => alert("Error fetching"));
}

// -------- SHOW WEATHER ----------
function showWeather(data) {
  weatherCard.classList.remove("hidden");
  forecastContainer.classList.remove("hidden");
  cityName.textContent = `${data.name}, ${data.sys.country}`;
  temperature.textContent = `${Math.round(data.main.temp)}°C`;
  description.textContent = data.weather[0].main;
  humidity.textContent = data.main.humidity;
  wind.textContent = data.wind.speed;
  windCompass.style.transform = `rotate(${data.wind.deg}deg)`;
  weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
  setBackground(data.weather[0].main);
  fetchForecast(data.coord.lat, data.coord.lon);
}

// -------- 5-DAY FORECAST ----------
function fetchForecast(lat, lon) {
  forecastContainer.innerHTML = "";
  fetch(
    `https://api.openweathermap.org/data/2.5/onecall?lat=${lat}&lon=${lon}&exclude=current,minutely,hourly,alerts&appid=${API_KEY}&units=metric`
  )
    .then((res) => res.json())
    .then((data) => {
      data.daily.slice(0, 5).forEach((day) => {
        const card = document.createElement("div");
        card.className = "forecastCard";
        const date = new Date(day.dt * 1000).toLocaleDateString("en-GB", {
          weekday: "short",
          day: "numeric",
        });
        card.innerHTML = `<p>${date}</p><img src="https://openweathermap.org/img/wn/${
          day.weather[0].icon
        }@2x.png"><p>${Math.round(day.temp.day)}°C</p><p>${
          day.weather[0].main
        }</p>`;
        forecastContainer.appendChild(card);
      });
    });
}

// -------- BACKGROUND EFFECTS ----------
function setBackground(cond) {
  clearEffects();
  cond = cond.toLowerCase();
  const hour = new Date().getHours();
  if (cond.includes("snow")) spawnSnow();
  else if (cond.includes("rain")) spawnRain();
  else if (cond.includes("cloud")) spawnClouds();
  else if (cond.includes("thunder") || cond.includes("storm")) spawnThunder();
  else if (cond.includes("clear")) {
    if (hour >= 18 || hour < 6) spawnNight();
    else spawnDay();
  } else spawnDay();
}

function clearEffects() {
  backgroundEffects.innerHTML = "";
}

// -------- EFFECTS ----------
function spawnRain() {
  document.body.style.background = "linear-gradient(135deg,#283E51,#485563)";
  for (let i = 0; i < 100; i++) {
    const drop = document.createElement("div");
    drop.className = "raindrop";
    drop.style.left = Math.random() * 100 + "vw";
    drop.style.animationDuration = 0.5 + Math.random() + "s";
    backgroundEffects.appendChild(drop);
  }
}
function spawnClouds() {
  document.body.style.background = "linear-gradient(135deg,#757f9a,#d7dde8)";
  for (let i = 0; i < 7; i++) {
    const cloud = document.createElement("div");
    cloud.className = "cloud";
    cloud.style.top = i * 40 + "px";
    cloud.style.animationDuration = 50 + i * 10 + "s";
    backgroundEffects.appendChild(cloud);
  }
}
function spawnThunder() {
  spawnClouds();
  const flash = document.createElement("div");
  flash.className = "lightning";
  backgroundEffects.appendChild(flash);
}
function spawnSnow() {
  document.body.style.background = "linear-gradient(135deg,#5DADE2,#AED6F1)";
  for (let i = 0; i < 100; i++) {
    const snow = document.createElement("div");
    snow.className = "snowflake";
    snow.style.left = Math.random() * 100 + "vw";
    snow.style.animationDuration = 2 + Math.random() * 3 + "s";
    backgroundEffects.appendChild(snow);
  }
}
function spawnNight() {
  document.body.style.background = "linear-gradient(135deg,#0b0c2c,#020312)";
  for (let i = 0; i < 50; i++) {
    const star = document.createElement("div");
    star.className = "star";
    star.style.left = Math.random() * 100 + "vw";
    star.style.top = Math.random() * 100 + "vh";
    star.style.width = Math.random() * 3 + "px";
    star.style.height = star.style.width;
    backgroundEffects.appendChild(star);
  }
  const moon = document.createElement("div");
  moon.className = "moon";
  backgroundEffects.appendChild(moon);
}
function spawnDay() {
  document.body.style.background = "linear-gradient(135deg,#f7971e,#ffd200)";
  const sun = document.createElement("div");
  sun.className = "sun";
  backgroundEffects.appendChild(sun);
}
