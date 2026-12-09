import axios from "axios"

const getWeather = (latlng) => {
    const [lat, lon] = latlng
    const apiKey = import.meta.env.VITE_WEATHER_KEY
    return axios.get(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}`)
        .then(r => r.data)
}

export default { getWeather }
