const myApi = "3440a26919393963464f0b9a933243ef";
const units = "metric";
const lang = "ru";
const input = document.getElementById("input");
const formButton = document.getElementById("formButton");
const airPollutionDiv = document.getElementById("airPollution");
const currentWeatherDiv = document.getElementById("currentWeatherDiv");
const forecastDiv = document.getElementById("forecastDiv");
const modalElement = document.getElementById("errorModal");
const modalMessage = document.getElementById("modalMessage");
const airPollutionDescriptionObj = {
  1: { description: "Отличное", bsClass: "alert-success" },
  2: { description: "Хорошее", bsClass: "alert-success" },
  3: { description: "Удовлетворительное", bsClass: "alert-warning" },
  4: { description: "Плохое", bsClass: "alert-danger" },
  5: { description: "Ужасное", bsClass: "alert-danger" },
};

async function getGeoByCityName(cityName) {
  const url = `https://api.openweathermap.org/geo/1.0/direct?q=${cityName}&limit=1&appid=${myApi}`;
  const response = await fetch(url);
  if (response.ok) {
    const data = await response.json();
    if (data.length === 0) {
      showModal("Такого города нет");
      throw new Error("Город не найден");
    }
    let clearData = {
      lat: data[0].lat,
      lon: data[0].lon,
    };
    return clearData;
  } else {
    console.error("Ошибка при получении данных");
    throw new Error(`HTTP-код ошибки: ${response.status}`);
  }
}

function getUrlByInput(lat, lon) {
  let weatherUrlObject = {
    currentWeather: `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${myApi}&units=${units}&lang=${lang}`,
    fiveDaysWeather: `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${myApi}&units=${units}&lang=${lang}`,
    airPollution: `http://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${myApi}`,
  };
  return weatherUrlObject;
}

async function getWeather(url) {
  const response = await fetch(url);
  if (response.ok) {
    console.log("Получен успешный ответ URL" + url);
    return await response.json();
  } else {
    console.error("Ошибка при получении данных" + url);
    throw new Error(`HTTP-код ошибки: ${response.status}`);
  }
}

formButton.addEventListener("click", async (event) => {
  event.preventDefault();
  const cityName = input.value;
  localStorage.setItem("cityName", cityName);
  displayAllWeather(cityName);
});

document.addEventListener("DOMContentLoaded", () => {
  const cityName = localStorage.getItem("cityName");
  if (cityName) {
    input.value = cityName;
    displayAllWeather(cityName);
  }
});

async function displayAllWeather(cityName) {
  let geoData = await getGeoByCityName(cityName);
  let urlsObject = getUrlByInput(geoData.lat, geoData.lon);

  let weatherData = await Promise.all([
    getWeather(urlsObject.currentWeather),
    getWeather(urlsObject.fiveDaysWeather),
    getWeather(urlsObject.airPollution),
  ]);

  let resultweaatherData = {
    currentWeather: weatherData[0],
    fiveDaysWeather: weatherData[1],
    airPollution: weatherData[2],
  };
  displayAirPollution(resultweaatherData.airPollution);
  displayCurrentWeather(resultweaatherData.currentWeather);
  displayForecastWeather(resultweaatherData.fiveDaysWeather);
}

function displayAirPollution(airPollution) {
  const airPollutionDescription =
    airPollutionDescriptionObj[airPollution.list[0].main.aqi];
  const airPollutionClasses = airPollutionDiv.classList;
  if (airPollutionClasses.length > 1) {
    airPollutionDiv.classList.remove(
      airPollutionClasses[airPollutionClasses.length - 1]
    );
  }
  airPollutionDiv.classList.add(airPollutionDescription.bsClass);
  airPollutionDiv.innerText = airPollutionDescription.description;
}

function getIconUrl(iconCode, size) {
  if (size === undefined) {
    size = "";
  } else if (size === "2x") {
    size = "@2x";
  } else if (size === "4x") {
    size = "@4x";
  } else {
    throw new Error("Неверный размер иконки");
  }
  return `https://openweathermap.org/img/wn/${iconCode}${size}.png`;
}

function displayCurrentWeather(currentWeather) {
  const cityName = currentWeather.name;
  const iconID = currentWeather.weather[0].icon;
  const iconUrl = getIconUrl(iconID, "4x");
  const temp = currentWeather.main.temp;
  const feelsLike = currentWeather.main.feels_like;
  const windSpeed = currentWeather.wind.speed;
  const humidity = currentWeather.main.humidity;
  const pressure = currentWeather.main.pressure;

  firstP = document.createElement("p");
  iconImg = document.createElement("img");
  iconImg.src = iconUrl;
  firstP.appendChild(iconImg);
  textContentFirstP = `Город: ${cityName}`;
  firstP.innerHTML += textContentFirstP;
  currentWeatherDiv.innerHTML = "";
  currentWeatherDiv.appendChild(firstP);

  secondPContent = `<table><tr><th>Температура воздуха:</th><td>${temp}°C</td></tr><tr><th>По ощущению:</th><td>${feelsLike}°C</td></tr><tr><th>Сила ветра:</th><td>${windSpeed} м/с</td></tr><tr><th>Влажность:</th><td>${humidity}%</td></tr><tr><th>Давление:</th><td>${pressure} мм рт. ст.</td></tr></table>`;
  currentWeatherDiv.innerHTML += secondPContent;
}

function displayForecastWeather(forecastWeather) {
  const table = document.createElement("table");
  table.classList.add("table", "table-secondary", "table-bordered");
  const firstRow =
    "<tr><th>Дата и време</th><th>Состояние погоды</th><th>Температура воздуха</th><th>Влажность</th><th>Давление</th><th>Сила ветра</th></tr>";
  table.innerHTML = firstRow;
  for (let weatherObj of forecastWeather.list) {
    const dataTime = weatherObj.dt_txt;
    const time = dataTime.split(" ")[1].split(":")[0] + "ч.";
    const data = dataTime.slice(5, 10);
    const finalDate = data + " " + time;
    const idIcon = weatherObj.weather[0].icon;
    const iconUrl = getIconUrl(idIcon);
    const temp = weatherObj.main.temp;
    const pressure = weatherObj.main.pressure;
    const humidity = weatherObj.main.humidity;
    const windSpeed = weatherObj.wind.speed;
    const row = `<tr><td>${finalDate}</td><td><img src="${iconUrl}" alt="Иконка погоды"></td><td>${temp}°C</td><td>${humidity}%</td><td>${pressure} мм рт. ст.</td><td>${windSpeed} м/с</td></tr>`;
    table.innerHTML += row;
  }
  forecastDiv.innerHTML = "";
  forecastDiv.appendChild(table);
}

function showModal(message) {
  modalMessage.textContent = message;
  const modal = new bootstrap.Modal(modalElement);
  modal.show();
}