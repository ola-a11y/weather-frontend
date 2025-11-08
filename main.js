// --- Define Core Elements ---
const bodyElement = document.body;
let searchinp = document.querySelector('.search input');
let searchBtn = document.querySelector('.search .search-btn'); 
let micBtn = document.querySelector('.search .mic-btn'); 
let langBtn = document.querySelector('.search .lang-btn'); 
let name = document.querySelector('.name');
let temp = document.querySelector('.temp');
let Humidity = document.querySelector('.Humidity');
let Wind = document.querySelector('.Wind');
let weatherIcon = document.querySelector('.weather-icon');

const weatherIcons = { 
    "Clouds": "./assets/cloudy (1).png", 
    "Clear": "./assets/sun.png", 
    "Rain": "./assets/rainy-day.png",
    "Drizzle": "./assets/rainy-day.png", 
    "Thunderstorm": "./assets/storm.png", 
    "Mist": "./assets/cloudy.png",
    "Snow": "./assets/snow.png"
};

// --- Voice Recognition Code  ---
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition; 
let currentLang = 'ar-EG'; 

if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false; 
    recognition.lang = currentLang; 
    
    // --- ⬇️ 4. Add click event for language button ⬇️ ---
    langBtn.addEventListener('click', () => {
        
        if (currentLang === 'ar-EG') {
            currentLang = 'en-US';
            langBtn.textContent = 'EN';
        } else {
            currentLang = 'ar-EG';
            langBtn.textContent = 'AR';
        }
        
        // Update the recognition object's language
        recognition.lang = currentLang;
    });

    // --- (Rest of mic code as is) ---
    micBtn.addEventListener('click', () => {
        try {
            // Before starting, ensure recognition uses the latest language
            recognition.lang = currentLang; 
            recognition.start(); 
        } catch(error) {
            console.error("Error starting voice recognition:", error);
        }
    });

    recognition.onstart = () => { 
        micBtn.classList.add('is-recording'); 
    };
    recognition.onerror = (event) => { 
        console.error(event.error); 
        micBtn.classList.remove('is-recording'); 
    };
    recognition.onend = () => {
        micBtn.classList.remove('is-recording'); 
    };

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript; 
        searchinp.value = transcript; 
        
        setTimeout(() => {
            performSearch();
        }, 300); 
    };
} else {
    console.log("Browser does not support Speech Recognition.");
    micBtn.style.display = 'none'; 
    // ⬇️ 5. Also hide lang button if feature is not supported
    langBtn.style.display = 'none'; 
}

// --- Main Search Function  ---
async function performSearch() {
    const cityFromInput = searchinp.value.trim();
    if (cityFromInput === "") {
        alert("Please enter a city name");
        return;
    }

    try {        
        const response = await fetch(`http://localhost:3000/weather?city=${cityFromInput}`);

        if (!response.ok) {
            const errorData = await response.json();
            alert(errorData.message || "City not found!");
            return;
        }
        const data = await response.json();

        const weather = data.weather;
        const location = data.location;
        
        temp.innerHTML = `${Math.round(weather.main.temp)}°C`;
        name.innerHTML = location.name; 
        Humidity.innerHTML = weather.main.humidity + "%";
        Wind.innerHTML = weather.wind.speed + "Km/h";
        
        const weatherCondition = weather.weather[0].main;
        weatherIcon.src = weatherIcons[weatherCondition] || "./assets/cloudy.png";
        
        document.querySelector(".landing").style.display = "flex";
        document.querySelector(".details").style.display = "flex";

    } catch (error) {
        console.error("Error fetching from backend:", error);
        alert("Could not connect to the server.");
    }
}

// --- Search Event Listeners ---
searchBtn.addEventListener('click', performSearch);
searchinp.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        performSearch();
    }
});


