console.log("Hello from script.js!");
//Check for misspelled ids
function checkElements(...elements) {
  elements.forEach(([name, el]) => {
    if (!el) {
      console.warn(`⚠️ Missing element: ${name}`);
    }
  });
}
const ddlUnits = document.querySelector("#ddlUnits");
let cityName, countryName, weatherData;
const currentCity = document.getElementById("currentCity");
const currentDate = document.getElementById("currentDate");
const currentTemp = document.getElementById("currentTemp");
const currentIcon = document.getElementById("currentIcon");
const feelsLike = document.getElementById("feels-like");
const humidity = document.getElementById("humidity");
const precipitation = document.getElementById("precipitation");
const wind = document.getElementById("wind");
const dailyForecast = document.querySelector(".daily-forecast");
const hourlyHours = document.querySelector(".hourly-hours");

//Call checkElements on DOM variables
checkElements(
  ["hourly-hours", hourlyHours],
  ["daily-forecast", dailyForecast],
  ["wind", wind],
  ["precipitation", precipitation],
  ["humidity", humidity],
  ["feels-like", feelsLike],
  ["currentCity", currentCity],
  ["currentDate", currentDate],
  ["currentTemp", currentTemp],
  ["currentIcon", currentIcon],
  ["ddlUnits", ddlUnits]
);

//Fetch lat and lon

async function getGeoData() {
  let search = "New Orleans, LA";

  // 💡 ACTION: Replace this with your actual LocationIQ API key
  const apiKey = LOCATIONIQ_API_KEY;

  // LocationIQ API Endpoint (uses an API key for identification)
  const url = `https://us1.locationiq.com/v1/search.php?key=${apiKey}&q=${search}&format=json&addressdetails=1`;

  try {
    // Fetch request is simple since the key is in the URL
    const response = await fetch(url);

    if (!response.ok) {
      // LocationIQ returns status codes like 401 (invalid key) or 404 (not found)
      throw new Error(`Response status: ${response.status}`);
    }

    const result = await response.json();
    console.log(result);
    let lat = result[0].lat;
    let lon = result[0].lon;
    loadLocationData(result);
    getWeatherData(lat, lon);
  } catch (error) {
    console.error("Geocoding Error:", error.message);
  }
}
function loadLocationData(locationData) {
  let location = locationData[0].address;
  cityName = location.city;
  //TODO: Figure out how to shorten the country name
  countryName = location.country_code.toUpperCase();

  const date = new Date();
  const dateOptions = {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  };

  const formattedDate = new Intl.DateTimeFormat("en-us", dateOptions).format(
    date
  );
  console.log(formattedDate);
  console.log(cityName, countryName);
  currentCity.textContent = `${cityName} , ${countryName}`;
  currentDate.textContent = formattedDate;
}

//Fetch Weather
async function getWeatherData(lat, lon) {
  let tempUnit = "celsius";
  let windUnit = "kmh";
  let precipUnit = "mm";

  if (ddlUnits.value === "fahrenheit") {
    tempUnit = "fahrenheit";
    windUnit = "mph";
    precipUnit = "inch";
  }

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min&hourly=temperature_2m,weather_code&current=temperature_2m,weather_code,precipitation,wind_speed_10m,relative_humidity_2m,apparent_temperature&wind_speed_unit=${windUnit}&temperature_unit=${tempUnit}&precipitation_unit=${precipUnit}`;
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }

    const result = await response.json();
    console.log(result);

    loadCurrentWeatherData(result);
    loadDailyWeatherData(result);
    loadHourlyWeatherData(result);
  } catch (error) {
    console.error(error.message);
  }
}

function loadCurrentWeatherData(weatherData) {
  currentTemp.textContent = Math.round(weatherData.current.temperature_2m);
  currentIcon.src = `/assets/images/icon-${getWeatherCodeName(
    weatherData.current.weather_code
  )}.webp`;
  feelsLike.textContent = weatherData.current.apparent_temperature;
  humidity.textContent = weatherData.current.relative_humidity_2m;
  wind.textContent = weatherData.current.wind_speed_10m;
  precipitation.textContent = weatherData.current.precipitation;
}

function loadDailyWeatherData(weatherData) {
  let daily = weatherData.daily;
  let htmlContent = '';
  let timezone = weatherData.timezone;
  if(!timezone) {
    console.error("Timezone data missing from weatherData!");
    timezone = "America/New_York";
  }
 
  for (let i = 0; i < 7; i++) {
    let date = new Date(daily.time[i]);
    let dayOfWeek = new Intl.DateTimeFormat("en-us", {weekday: "short", timeZone: timezone}).format(date);
    let weathercodeName = getWeatherCodeName(daily.weather_code[i]);
    let highTemp = Math.round(daily.temperature_2m_max[i])
    let lowTemp = Math.round(daily.temperature_2m_min[i]);

    htmlContent += `
      <div class="block daily-day">
        <p class="daily-day-title">${dayOfWeek}</p>
        <img
          class="daily-day-icon"
          src="/assets/images/icon-${weathercodeName}.webp"
          alt=""
          height="320"
          width="320"
        />
        <div class="daily-day-temps">
          <p class="daily-day-high">
            <span class="day-high-temp">${highTemp}</span>&deg;
          </p>
          <p class="daily-day-low">
            <span class="day-low-temp">${lowTemp}</span>&deg;
          </p>
        </div>
      </div>
    `
  }
  dailyForecast.innerHTML = htmlContent;
}

    // <div class="hourly-hour">
    //    <img
    //      src="/assets/images/icon-sunny.webp"
    //      alt=""
    //      class="hourly-hour-icon"
    //      width="40"
    //      height="40"
    //     />
    //    <p class="hourly-hour-time">3 PM</p>
    //    <p class="hourly-hour-temp">
    //       <span id="hourlyTemp">20</span>&deg;
    //    </p>
    // </div>

function loadHourlyWeatherData(weatherData){
  let hourly = weatherData.hourly;
  console.log(hourly);
  let htmlContent = '';
  let timezone = weatherData.timezone;
  if(!timezone) {
    console.error("Timezone data missing from weatherData!");
    timezone = "America/New_York";
  }
  for(let i = 0; i < 8; i++) {
    let temp = Math.round(hourly.temperature_2m[i]);
    let weathercodeName = getWeatherCodeName(hourly.weather_code[i]);
    let date = new Date(hourly.time[i]);
    // let hour = new Intl.DateTimeFormat("en-us", {weekday: "short", timeZone: timezone}).format(date);
    let hour = date.getUTCHours(); 

    
    htmlContent += `
      <div class="hourly-hour">
         <img
            src="/assets/images/icon-${weathercodeName}.webp"
            alt=""
            class="hourly-hour-icon"
            width="40"
            height="40"
         />
        <p class="hourly-hour-time">${hour} PM</p>
        <p class="hourly-hour-temp">
           <span id="hourlyTemp">${temp}</span>&deg;
        </p>
     </div>
    `
  }
  hourlyHours.innerHTML = htmlContent;
}
//Function to map out weather code for icons
function getWeatherCodeName(code) {
  //Found codes on the weather api docs
  const weathercodes = {
    0: "sunny",
    1: "partly-cloudy",
    2: "partly-cloudy",
    3: "overcast",
    45: "fog",
    48: "fog",
    51: "drizzle",
    53: "drizzle",
    55: "drizzle",
    56: "drizzle",
    57: "drizzle",
    61: "rain",
    63: "rain",
    65: "rain",
    66: "rain",
    67: "rain",
    71: "snow",
    73: "snow",
    75: "snow",
    77: "snow",
    80: "rain",
    81: "rain",
    82: "rain",
    85: "snow",
    86: "snow",
    95: "storm",
    96: "storm",
    99: "storm",
  };
  return weathercodes[code];
}
getGeoData();

//Axios Weather
// const axios = require('axios');

// let config = {
//   method: 'get',
//   maxBodyLength: Infinity,
//   url: 'https://api.open-meteo.com/v1/forecast?latitude=52.52&longitude=13.41&daily=weather_code,temperature_2m_max,temperature_2m_min&hourly=temperature_2m,weather_code&current=temperature_2m,weather_code,precipitation,wind_speed_10m,relative_humidity_2m,apparent_temperature',
//   headers: { }
// };

// axios.request(config)
// .then((response) => {
//   console.log(JSON.stringify(response.data));
// })
// .catch((error) => {
//   console.log(error);
// });

//Axios lat & lon
// const axios = require('axios');

// let config = {
//   method: 'get',
//   maxBodyLength: Infinity,
//   url: 'https://nominatim.openstreetmap.org/search?q=baton+rouge&format=json',
//   headers: { }
// };

// axios.request(config)
// .then((response) => {
//   console.log(JSON.stringify(response.data));
// })
// .catch((error) => {
//   console.log(error);
// });
