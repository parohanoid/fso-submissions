import axios from 'axios'
import { useEffect, useState } from 'react'
import weatherService from './services/weatherService'

const Search = ({ setSearchKey }) => {
    return (
        <div>find countries <input type="text" onChange={(e) => setSearchKey(e.target.value)} /></div>
    )
}

const CountryView = ({ showCountryView, countryToShow, weatherData }) => {
    if (showCountryView) {
        const country = countryToShow
        return (
            <>
                <h1>{country.name.common}</h1>
                <div>Capital {country.capital[0]}</div>
                <div>Area {country.area}</div>
                <h2>Languages</h2>
                <ul>
                    {Object.values(country.languages).map(l => <li>{l}</li>)}
                </ul>
                <img src={country.flags.png} />
                <h2>Weather in {country.capital[0]}</h2>
                {weatherData 
                    ? <>
                        <p>Temperature {weatherData.main.temp} Celsius</p>
                        <img src={`https://openweathermap.org/payload/api/media/file/${weatherData.weather[0].icon}.png`} />
                        <p>Wind {weatherData.wind.speed} m/s</p>
                    </> : ""}

            </>
    )}
    return null
}

const ShowCountries = ({ filteredCountries, showCountryView, setShowCountryView, setCountryToShow }) => {
    // if (filteredCountries.length === 1) {
    //     const country = filteredCountries[0]
    //     return <CountryView country={country} key={country.name.common} />
    // } 
    
    if (!showCountryView) {
        if (filteredCountries.length <= 10 && filteredCountries.length > 1) {
            return (
                filteredCountries.map(c =>
                    <div key={c.name.common}>
                        {c.name.common}
                        <button onClick={() => {setShowCountryView(true); setCountryToShow(c)}}>Show</button>
                    </div>)
            )
        } else if (filteredCountries.length > 10) {
            return <div>Too many matches, specify another filter</div>
        }
    }
    return null
}

const App = () => {
    const [countries, setCountries] = useState(null)
    const [searchKey, setSearchKey] = useState('')
    const [filteredCountries, setFilteredCountries] = useState([])
    const [showCountryView, setShowCountryView] = useState(false)
    const [countryToShow, setCountryToShow] = useState(null)
    const [weatherData, setWeatherData] = useState(null)
    // [true, country]

    const hookToGetAll = () => {
        axios.get("https://studies.cs.helsinki.fi/restcountries/api/all").then(r => setCountries(r.data))
    }
    useEffect(hookToGetAll, [])

    const hookToSearchCountries = () => {
        if (searchKey !== '') {
            const matches = countries.filter(c => c.name.common.toLowerCase().includes(searchKey.toLowerCase()))
            setFilteredCountries(matches)
            if (matches.length === 1) {
                setShowCountryView(true)
                setCountryToShow(matches[0])
            } else if (matches.length > 1) {
                setShowCountryView(false)
                setCountryToShow(null)
            } 
        } else {
            setFilteredCountries([])
            setShowCountryView(false)
            setCountryToShow(null)
        }
    }
    useEffect(hookToSearchCountries, [searchKey, countries])

    const hookToGetWeather = () => {
        if (countryToShow) {
            weatherService.getWeather(countryToShow.capitalInfo.latlng).then((d) => setWeatherData(d))
        }
    }
    useEffect(hookToGetWeather, [countryToShow])

    if (countries === null) {
        return <p>Got no countries from the source API</p>
    }

    return (
        <>
            <Search setSearchKey={setSearchKey} />
            <CountryView showCountryView={showCountryView} countryToShow={countryToShow} weatherData={weatherData}/>
            <ShowCountries showCountryView={showCountryView} setShowCountryView={setShowCountryView} setCountryToShow={setCountryToShow} filteredCountries={filteredCountries} />
        </>
    )
}

export default App