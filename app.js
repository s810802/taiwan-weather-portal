/* ==========================================================================
   台灣即時氣象 — Application Logic
   OpenWeatherMap Live Current + 5-Day Forecast + Fixed High-Quality City Photos
   Weather Atmosphere (晴天 / 陰天 / 下雨) + Theme Switcher (亮 / 暗 / 系統)
   City Search + Precipitation % + High/Low Temp SVG Chart + Google Maps
   ========================================================================== */

(() => {
  "use strict";

  const API_KEY = "39596c73782eacaa1293839dfd69a243";
  const CURRENT_WEATHER_URL = "https://api.openweathermap.org/data/2.5/weather";
  const FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast";
  const GEO_URL = "https://api.openweathermap.org/geo/1.0/direct";

  const STORAGE_THEME_KEY = "tw_weather_theme_mode";
  const STORAGE_CITY_KEY = "tw_weather_last_city";

  /* ------------------------------------------------------------------------
     Fixed Catalog of All 22 Taiwan Cities/Counties + Popular Scenic Spots
     Every city has a dedicated, fixed, unchanging local high-quality photo.
     ------------------------------------------------------------------------ */
  const TAIWAN_CITIES = [
    {
      id: "taipei",
      name: "台北市",
      en: "Taipei",
      aliases: ["台北", "臺北", "臺北市", "信義", "台北101", "taipei"],
      region: "north",
      regionLabel: "北部",
      major: true,
      lat: 25.0330,
      lon: 121.5654,
      image: "images/taipei.jpg",
      landmark: "台北 101 與信義天際線夕照"
    },
    {
      id: "new-taipei",
      name: "新北市",
      en: "New Taipei",
      aliases: ["新北", "板橋", "九份", "淡水", "三重", "中和", "新店", "new taipei"],
      region: "north",
      regionLabel: "北部",
      major: true,
      lat: 25.0120,
      lon: 121.4657,
      image: "images/new-taipei.jpg",
      landmark: "九份山城與北台灣山海風光"
    },
    {
      id: "keelung",
      name: "基隆市",
      en: "Keelung",
      aliases: ["基隆", "雨都", "和平島", "keelung"],
      region: "north",
      regionLabel: "北部",
      major: true,
      lat: 25.1276,
      lon: 121.7392,
      image: "images/keelung.jpg",
      landmark: "基隆港內港與海港天際線"
    },
    {
      id: "taoyuan",
      name: "桃園市",
      en: "Taoyuan",
      aliases: ["桃園", "中壢", "大溪", "石門水庫", "taoyuan"],
      region: "north",
      regionLabel: "北部",
      major: true,
      lat: 24.9936,
      lon: 121.3010,
      image: "images/taoyuan.jpg",
      landmark: "石門水庫湖光山色全景"
    },
    {
      id: "hsinchu",
      name: "新竹市",
      en: "Hsinchu City",
      aliases: ["新竹", "風城", "竹科", "迎曦門", "南寮", "hsinchu"],
      region: "north",
      regionLabel: "北部",
      major: true,
      lat: 24.8138,
      lon: 120.9675,
      image: "images/hsinchu.jpg",
      landmark: "竹塹城迎曦門與風城街景"
    },
    {
      id: "hsinchu-county",
      name: "新竹縣",
      en: "Hsinchu County",
      aliases: ["竹北", "內灣", "北埔", "司馬庫斯", "關西", "hsinchu county"],
      region: "north",
      regionLabel: "北部",
      major: false,
      lat: 24.8387,
      lon: 121.0177,
      image: "images/hsinchu-county.jpg",
      landmark: "司馬庫斯山林與客庄風光"
    },
    {
      id: "miaoli",
      name: "苗栗縣",
      en: "Miaoli",
      aliases: ["苗栗", "三義", "龍騰斷橋", "南庄", "竹南", "miaoli"],
      region: "central",
      regionLabel: "中部",
      major: false,
      lat: 24.5602,
      lon: 120.8214,
      image: "images/miaoli.jpg",
      landmark: "三義龍騰斷橋紅磚拱橋遺址"
    },
    {
      id: "taichung",
      name: "台中市",
      en: "Taichung",
      aliases: ["台中", "臺中", "臺中市", "逢甲", "高美濕地", "七期", "歌劇院", "taichung"],
      region: "central",
      regionLabel: "中部",
      major: true,
      lat: 24.1477,
      lon: 120.6736,
      image: "images/taichung.jpg",
      landmark: "台中高美濕地與中台灣風景"
    },
    {
      id: "changhua",
      name: "彰化縣",
      en: "Changhua",
      aliases: ["彰化", "鹿港", "八卦山", "員林", "changhua"],
      region: "central",
      regionLabel: "中部",
      major: false,
      lat: 24.0518,
      lon: 120.5161,
      image: "images/changhua.jpg",
      landmark: "鹿港龍山寺古蹟建築群"
    },
    {
      id: "nantou",
      name: "南投縣",
      en: "Nantou",
      aliases: ["南投", "日月潭", "埔里", "清境", "溪頭", "合歡山", "nantou"],
      region: "central",
      regionLabel: "中部",
      major: true,
      lat: 23.9609,
      lon: 120.9718,
      image: "images/nantou.jpg",
      landmark: "日月潭水社碼頭與群山倒影"
    },
    {
      id: "yunlin",
      name: "雲林縣",
      en: "Yunlin",
      aliases: ["雲林", "斗六", "虎尾", "西螺", "北港", "古坑", "yunlin"],
      region: "central",
      regionLabel: "中部",
      major: false,
      lat: 23.7092,
      lon: 120.4313,
      image: "images/yunlin.jpg",
      landmark: "西螺大橋跨越濁水溪全景"
    },
    {
      id: "chiayi",
      name: "嘉義市",
      en: "Chiayi City",
      aliases: ["嘉義", "蘭潭", "檜意森活村", "chiayi"],
      region: "south",
      regionLabel: "南部",
      major: true,
      lat: 23.4801,
      lon: 120.4491,
      image: "images/chiayi.jpg",
      landmark: "蘭潭湖畔與嘉義市風光"
    },
    {
      id: "chiayi-county",
      name: "嘉義縣",
      en: "Chiayi County",
      aliases: ["阿里山", "太保", "民雄", "故宮南院", "alishan", "chiayi county"],
      region: "south",
      regionLabel: "南部",
      major: false,
      lat: 23.4518,
      lon: 120.2555,
      image: "images/chiayi-county.jpg",
      landmark: "阿里山壯麗雲海與高山日落"
    },
    {
      id: "tainan",
      name: "台南市",
      en: "Tainan",
      aliases: ["台南", "臺南", "臺南市", "安平", "赤崁樓", "古都", "tainan"],
      region: "south",
      regionLabel: "南部",
      major: true,
      lat: 22.9999,
      lon: 120.2269,
      image: "images/tainan.jpg",
      landmark: "府城赤崁樓文昌閣歷史風華"
    },
    {
      id: "kaohsiung",
      name: "高雄市",
      en: "Kaohsiung",
      aliases: ["高雄", "愛河", "85大樓", "西子灣", "駁二", "左營", "kaohsiung"],
      region: "south",
      regionLabel: "南部",
      major: true,
      lat: 22.6273,
      lon: 120.3014,
      image: "images/kaohsiung.jpg",
      landmark: "高雄 85 大樓與港灣暮色天際線"
    },
    {
      id: "pingtung",
      name: "屏東縣",
      en: "Pingtung",
      aliases: ["屏東", "墾丁", "恆春", "鵝鑾鼻", "小琉球", "kenting", "pingtung"],
      region: "south",
      regionLabel: "南部",
      major: true,
      lat: 22.6714,
      lon: 120.4881,
      image: "images/pingtung.jpg",
      landmark: "墾丁鵝鑾鼻燈塔與南國碧空"
    },
    {
      id: "yilan",
      name: "宜蘭縣",
      en: "Yilan",
      aliases: ["宜蘭", "羅東", "礁溪", "頭城", "龜山島", "蘇澳", "yilan"],
      region: "east",
      regionLabel: "東部",
      major: true,
      lat: 24.7570,
      lon: 121.7533,
      image: "images/yilan.jpg",
      landmark: "龜山島與太平洋蘭陽海景"
    },
    {
      id: "hualien",
      name: "花蓮縣",
      en: "Hualien",
      aliases: ["花蓮", "太魯閣", "七星潭", "玉里", "瑞穗", "taroko", "hualien"],
      region: "east",
      regionLabel: "東部",
      major: true,
      lat: 23.9872,
      lon: 121.6015,
      image: "images/hualien.jpg",
      landmark: "太魯閣峽谷國家公園山水景致"
    },
    {
      id: "taitung",
      name: "台東縣",
      en: "Taitung",
      aliases: ["台東", "臺東", "臺東縣", "三仙台", "池上", "伯朗大道", "知本", "綠島", "蘭嶼", "taitung"],
      region: "east",
      regionLabel: "東部",
      major: true,
      lat: 22.7583,
      lon: 121.1444,
      image: "images/taitung.jpg",
      landmark: "台東三仙台八拱跨海步橋與東海岸"
    },
    {
      id: "penghu",
      name: "澎湖縣",
      en: "Penghu",
      aliases: ["澎湖", "馬公", "七美", "跨海大橋", "penghu"],
      region: "islands",
      regionLabel: "離島",
      major: true,
      lat: 23.5712,
      lon: 119.5793,
      image: "images/penghu.jpg",
      landmark: "澎湖跨海大橋與蔚藍海峽"
    },
    {
      id: "kinmen",
      name: "金門縣",
      en: "Kinmen",
      aliases: ["金門", "金城", "莒光樓", "kinmen"],
      region: "islands",
      regionLabel: "離島",
      major: false,
      lat: 24.4493,
      lon: 118.3767,
      image: "images/kinmen.jpg",
      landmark: "金門莒光樓夜色與戰地古韻"
    },
    {
      id: "lienchiang",
      name: "連江縣（馬祖）",
      en: "Matsu / Lienchiang",
      aliases: ["馬祖", "連江", "南竿", "北竿", "芹壁", "東引", "matsu", "lienchiang"],
      region: "islands",
      regionLabel: "離島",
      major: false,
      lat: 26.1505,
      lon: 119.9499,
      image: "images/lienchiang.jpg",
      landmark: "馬祖北竿芹壁閩東石屋聚落"
    }
  ];

  // Additional famous Taiwan spots searchable directly with exact coordinates & parent county fixed photo
  const TAIWAN_SPOTS = [
    { id: "spot-jiufen", name: "九份", en: "Jiufen", aliases: ["九份", "瑞芳", "jiufen"], region: "north", regionLabel: "新北景點", lat: 25.1099, lon: 121.8452, image: "images/new-taipei.jpg", landmark: "新北瑞芳・九份山城" },
    { id: "spot-tamsui", name: "淡水", en: "Tamsui", aliases: ["淡水", "漁人碼頭", "tamsui"], region: "north", regionLabel: "新北景點", lat: 25.1695, lon: 121.4408, image: "images/new-taipei.jpg", landmark: "新北淡水・淡水河口與觀音山" },
    { id: "spot-yangmingshan", name: "陽明山", en: "Yangmingshan", aliases: ["陽明山", "竹子湖", "yangmingshan"], region: "north", regionLabel: "台北景點", lat: 25.1942, lon: 121.5609, image: "images/taipei.jpg", landmark: "台北・陽明山國家公園" },
    { id: "spot-sunmoonlake", name: "日月潭", en: "Sun Moon Lake", aliases: ["日月潭", "魚池", "sun moon lake"], region: "central", regionLabel: "南投景點", lat: 23.8572, lon: 120.9159, image: "images/nantou.jpg", landmark: "南投魚池・日月潭國家風景區" },
    { id: "spot-alishan", name: "阿里山", en: "Alishan", aliases: ["阿里山", "alishan"], region: "south", regionLabel: "嘉義景點", lat: 23.5105, lon: 120.8027, image: "images/chiayi-county.jpg", landmark: "嘉義・阿里山國家森林遊樂區" },
    { id: "spot-kenting", name: "墾丁", en: "Kenting", aliases: ["墾丁", "恆春", "南灣", "kenting"], region: "south", regionLabel: "屏東景點", lat: 21.9449, lon: 120.7979, image: "images/pingtung.jpg", landmark: "屏東恆春・墾丁國家公園海岸" },
    { id: "spot-taroko", name: "太魯閣", en: "Taroko", aliases: ["太魯閣", "天祥", "taroko"], region: "east", regionLabel: "花蓮景點", lat: 24.1586, lon: 121.6215, image: "images/hualien.jpg", landmark: "花蓮秀林・太魯閣國家公園峽谷" },
    { id: "spot-greenisland", name: "綠島", en: "Green Island", aliases: ["綠島", "green island"], region: "east", regionLabel: "台東離島", lat: 22.6615, lon: 121.4910, image: "images/taitung.jpg", landmark: "台東・綠島太平洋珊瑚海岸" },
    { id: "spot-lanyu", name: "蘭嶼", en: "Orchid Island", aliases: ["蘭嶼", "lanyu", "orchid island"], region: "east", regionLabel: "台東離島", lat: 22.0543, lon: 121.5453, image: "images/taitung.jpg", landmark: "台東・蘭嶼達悟族海島風光" },
    { id: "spot-xiaoliuqiu", name: "小琉球", en: "Xiaoliuqiu", aliases: ["小琉球", "琉球嶼", "xiaoliuqiu"], region: "south", regionLabel: "屏東離島", lat: 22.3396, lon: 120.3698, image: "images/pingtung.jpg", landmark: "屏東・小琉球珊瑚礁海龜秘境" }
  ];

  const ALL_LOCAL_PLACES = [...TAIWAN_CITIES, ...TAIWAN_SPOTS];

  /* ------------------------------------------------------------------------
     State
     ------------------------------------------------------------------------ */
  const state = {
    currentCity: TAIWAN_CITIES[0],
    currentRegion: "major",
    themeMode: "system", // 'light' | 'dark' | 'system'
    resolvedTheme: "dark",
    weatherMood: "sunny", // 'sunny' | 'cloudy' | 'rainy' | 'night'
    isThunderstorm: false,
    isSnow: false,
    chartMode: "5day", // '5day' | '24h'
    activeBgSlot: "a",
    currentWeatherData: null,
    dailyForecast: [],
    hourlyForecast: [],
    tzOffsetSec: 28800, // Taiwan GMT+8 default
    searchHighlightIdx: -1,
    searchResults: [],
    geoDebounceTimer: null,
    isLoading: false
  };

  /* ------------------------------------------------------------------------
     DOM References
     ------------------------------------------------------------------------ */
  const dom = {
    html: document.documentElement,
    bgA: document.getElementById("city-bg-a"),
    bgB: document.getElementById("city-bg-b"),
    weatherCanvas: document.getElementById("weather-canvas"),
    lightningFlash: document.querySelector(".lightning-flash"),

    headerDate: document.getElementById("header-date"),
    headerTime: document.getElementById("header-time"),
    headerTz: document.getElementById("header-tz"),
    heroDate: document.getElementById("hero-date"),
    heroTime: document.getElementById("hero-time"),

    searchInput: document.getElementById("city-search-input"),
    searchClearBtn: document.getElementById("search-clear-btn"),
    geoLocateBtn: document.getElementById("geo-locate-btn"),
    searchDropdown: document.getElementById("search-dropdown"),

    themeButtons: document.querySelectorAll(".theme-btn"),
    refreshBtn: document.getElementById("refresh-btn"),

    regionTabs: document.getElementById("region-tabs"),
    cityPills: document.getElementById("city-pills"),

    statusBanner: document.getElementById("status-banner"),
    statusBannerText: document.getElementById("status-banner-text"),
    statusRetryBtn: document.getElementById("status-retry-btn"),

    dashboardMain: document.getElementById("dashboard-main"),

    cityName: document.getElementById("city-name"),
    cityRegionBadge: document.getElementById("city-region-badge"),
    weatherCategoryPill: document.getElementById("weather-category-pill"),
    weatherCategoryText: document.getElementById("weather-category-text"),
    cityLandmark: document.getElementById("city-landmark"),
    heroWeatherArt: document.getElementById("hero-weather-art"),
    currentTemp: document.getElementById("current-temp"),
    weatherDesc: document.getElementById("weather-desc"),
    feelsLike: document.getElementById("feels-like"),
    todayHiLo: document.getElementById("today-hi-lo"),
    heroPopValue: document.getElementById("hero-pop-value"),
    heroPopAdvice: document.getElementById("hero-pop-advice"),
    heroPopWindow: document.getElementById("hero-pop-window"),
    heroPopBar: document.getElementById("hero-pop-bar"),
    heroUpdatedAt: document.getElementById("hero-updated-at"),
    heroPhotoTag: document.getElementById("hero-photo-tag"),

    metricHumidity: document.getElementById("metric-humidity"),
    metricHumidityNote: document.getElementById("metric-humidity-note"),
    metricWind: document.getElementById("metric-wind"),
    metricWindDir: document.getElementById("metric-wind-dir"),
    metricClouds: document.getElementById("metric-clouds"),
    metricCloudsNote: document.getElementById("metric-clouds-note"),
    metricVisibility: document.getElementById("metric-visibility"),
    metricVisibilityNote: document.getElementById("metric-visibility-note"),
    metricPressure: document.getElementById("metric-pressure"),
    metricPressureNote: document.getElementById("metric-pressure-note"),
    metricSun: document.getElementById("metric-sun"),
    metricDaylight: document.getElementById("metric-daylight"),

    chartSubtitle: document.getElementById("chart-subtitle"),
    chartLegend: document.getElementById("chart-legend"),
    chartSvg: document.getElementById("temp-chart-svg"),
    chartStage: document.getElementById("chart-stage"),
    chartTooltip: document.getElementById("chart-tooltip"),
    chartModeBtns: document.querySelectorAll(".mini-tab"),

    forecast5DayGrid: document.getElementById("forecast-5day-grid"),
    hourlyStrip: document.getElementById("hourly-strip"),

    mapCityTitle: document.getElementById("map-city-title"),
    mapCoordsText: document.getElementById("map-coords-text"),
    mapExternalLink: document.getElementById("map-external-link"),
    cityMapIframe: document.getElementById("city-map-iframe"),
    footerCityCredit: document.getElementById("footer-city-credit")
  };

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function normalizeQuery(str) {
    return (str || "")
      .trim()
      .toLowerCase()
      .replace(/臺/g, "台")
      .replace(/\s+/g, " ");
  }

  function formatWeekday(dayIdx) {
    const names = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
    return names[dayIdx] || "";
  }

  function formatLocalFromUnix(unixSec, tzOffsetSec) {
    const d = new Date((unixSec + tzOffsetSec) * 1000);
    const hh = String(d.getUTCHours()).padStart(2, "0");
    const mm = String(d.getUTCMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  }

  function getDateKeyFromUnix(unixSec, tzOffsetSec) {
    const d = new Date((unixSec + tzOffsetSec) * 1000);
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, "0");
    const day = String(d.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function getWindDirectionZh(deg) {
    if (typeof deg !== "number" || Number.isNaN(deg)) return "風向不定";
    const dirs = ["北風", "東北風", "東風", "東南風", "南風", "西南風", "西風", "西北風"];
    const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
    return dirs[idx];
  }

  function getBeaufortScale(speedMs) {
    const limits = [0.3, 1.6, 3.4, 5.5, 8.0, 10.8, 13.9, 17.2, 20.8, 24.5, 28.5, 32.7];
    let level = 0;
    for (let i = 0; i < limits.length; i++) {
      if (speedMs >= limits[i]) level = i + 1;
    }
    return `${level} 級風`;
  }

  function classifyWeather(weatherId, icon) {
    const isNight = typeof icon === "string" && icon.endsWith("n");
    // Thunderstorm / Drizzle / Rain -> 下雨
    if (weatherId >= 200 && weatherId < 600) {
      return {
        mood: "rainy",
        categoryLabel: weatherId < 300 ? "雷陣雨・下雨" : "下雨",
        pillClass: "rainy",
        iconKind: weatherId < 300 ? "storm" : "rain",
        isThunderstorm: weatherId < 300,
        isSnow: false
      };
    }
    // Snow
    if (weatherId >= 600 && weatherId < 700) {
      return {
        mood: "cloudy",
        categoryLabel: "降雪",
        pillClass: "cloudy",
        iconKind: "snow",
        isThunderstorm: false,
        isSnow: true
      };
    }
    // Clear (800) or Few clouds (801: 晴，少雲) -> 晴天
    if (weatherId === 800 || weatherId === 801) {
      return {
        mood: isNight ? "night" : "sunny",
        categoryLabel: isNight ? "晴朗夜晚" : "晴天",
        pillClass: isNight ? "night" : "sunny",
        iconKind: weatherId === 800 ? (isNight ? "clear-night" : "sun") : (isNight ? "partly-night" : "partly-sun"),
        isThunderstorm: false,
        isSnow: false
      };
    }
    // Mist / Fog / Haze (7xx) or Scattered/Broken/Overcast clouds (802-804) -> 陰天
    return {
      mood: "cloudy",
      categoryLabel: weatherId >= 700 && weatherId < 800 ? "起霧・陰天" : "陰天",
      pillClass: "cloudy",
      iconKind: weatherId >= 700 && weatherId < 800 ? "mist" : "cloud",
      isThunderstorm: false,
      isSnow: false
    };
  }

  /* ------------------------------------------------------------------------
     High-Craft Animated Weather SVG Artworks
     ------------------------------------------------------------------------ */
  function renderWeatherSvg(kind) {
    switch (kind) {
      case "sun":
        return `
          <svg viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <radialGradient id="sunCore" cx="42%" cy="38%" r="60%">
                <stop offset="0%" stop-color="#FEF08A"/>
                <stop offset="55%" stop-color="#FACC15"/>
                <stop offset="100%" stop-color="#F97316"/>
              </radialGradient>
            </defs>
            <circle cx="48" cy="48" r="34" fill="#FDE047" fill-opacity="0.16"/>
            <g class="svg-sun-spin" stroke="#FBBF24" stroke-width="4.2" stroke-linecap="round">
              <line x1="48" y1="9" x2="48" y2="18"/>
              <line x1="48" y1="78" x2="48" y2="87"/>
              <line x1="9" y1="48" x2="18" y2="48"/>
              <line x1="78" y1="48" x2="87" y2="48"/>
              <line x1="20.4" y1="20.4" x2="26.8" y2="26.8"/>
              <line x1="69.2" y1="69.2" x2="75.6" y2="75.6"/>
              <line x1="75.6" y1="20.4" x2="69.2" y2="26.8"/>
              <line x1="26.8" y1="69.2" x2="20.4" y2="75.6"/>
            </g>
            <circle cx="48" cy="48" r="21" fill="url(#sunCore)"/>
          </svg>`;

      case "partly-sun":
        return `
          <svg viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <radialGradient id="psSun" cx="40%" cy="35%" r="65%">
                <stop offset="0%" stop-color="#FEF08A"/>
                <stop offset="100%" stop-color="#F97316"/>
              </radialGradient>
              <linearGradient id="psCloud" x1="20" y1="42" x2="76" y2="78" gradientUnits="userSpaceOnUse">
                <stop stop-color="#FFFFFF"/>
                <stop offset="1" stop-color="#CBD5E1"/>
              </linearGradient>
            </defs>
            <g class="svg-sun-spin" style="transform-origin: 36px 34px;" stroke="#FBBF24" stroke-width="3.2" stroke-linecap="round">
              <line x1="36" y1="9" x2="36" y2="15"/>
              <line x1="11" y1="34" x2="17" y2="34"/>
              <line x1="18.3" y1="16.3" x2="22.6" y2="20.6"/>
              <line x1="53.7" y1="16.3" x2="49.4" y2="20.6"/>
            </g>
            <circle cx="36" cy="34" r="15.5" fill="url(#psSun)"/>
            <g class="svg-cloud-float">
              <path d="M27 72h42a13 13 0 0 0 1.8-25.86A18.5 18.5 0 0 0 34.4 48.2 12 12 0 0 0 27 72z" fill="url(#psCloud)"/>
            </g>
          </svg>`;

      case "clear-night":
        return `
          <svg viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="moonGrad" x1="24" y1="20" x2="70" y2="76" gradientUnits="userSpaceOnUse">
                <stop stop-color="#FEF9C3"/>
                <stop offset="1" stop-color="#93C5FD"/>
              </linearGradient>
            </defs>
            <circle cx="48" cy="48" r="34" fill="#818CF8" fill-opacity="0.14"/>
            <path d="M62.5 58.5A23 23 0 0 1 36.5 24a24 24 0 1 0 34 34 22.7 22.7 0 0 1-8 .5z" fill="url(#moonGrad)"/>
            <circle cx="67" cy="25" r="2.6" fill="#FEF08A"/>
            <circle cx="76" cy="38" r="1.8" fill="#E0F2FE"/>
            <circle cx="24" cy="29" r="2" fill="#E0F2FE" fill-opacity="0.85"/>
          </svg>`;

      case "partly-night":
        return `
          <svg viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="pnCloud" x1="20" y1="42" x2="78" y2="76" gradientUnits="userSpaceOnUse">
                <stop stop-color="#E2E8F0"/>
                <stop offset="1" stop-color="#94A3B8"/>
              </linearGradient>
            </defs>
            <path d="M48 44A16 16 0 0 1 31 20a17 17 0 1 0 23 23 16 16 0 0 1-6 1z" fill="#FDE68A"/>
            <circle cx="58" cy="21" r="2" fill="#FEF08A"/>
            <g class="svg-cloud-float">
              <path d="M27 72h42a13 13 0 0 0 1.8-25.86A18.5 18.5 0 0 0 34.4 48.2 12 12 0 0 0 27 72z" fill="url(#pnCloud)"/>
            </g>
          </svg>`;

      case "rain":
        return `
          <svg viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="rainCloud" x1="18" y1="22" x2="78" y2="62" gradientUnits="userSpaceOnUse">
                <stop stop-color="#E2E8F0"/>
                <stop offset="1" stop-color="#64748B"/>
              </linearGradient>
            </defs>
            <g class="svg-cloud-float">
              <path d="M24 58h48a14 14 0 0 0 1.9-27.86A20.5 20.5 0 0 0 33.4 33 12.5 12.5 0 0 0 24 58z" fill="url(#rainCloud)"/>
            </g>
            <g stroke="#38BDF8" stroke-width="4" stroke-linecap="round">
              <line class="svg-rain-drop" x1="34" y1="66" x2="30" y2="79"/>
              <line class="svg-rain-drop" x1="50" y1="66" x2="46" y2="81"/>
              <line class="svg-rain-drop" x1="66" y1="66" x2="62" y2="79"/>
            </g>
          </svg>`;

      case "storm":
        return `
          <svg viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="stormCloud" x1="18" y1="20" x2="78" y2="60" gradientUnits="userSpaceOnUse">
                <stop stop-color="#CBD5E1"/>
                <stop offset="1" stop-color="#475569"/>
              </linearGradient>
            </defs>
            <g class="svg-cloud-float">
              <path d="M24 56h48a14 14 0 0 0 1.9-27.86A20.5 20.5 0 0 0 33.4 31 12.5 12.5 0 0 0 24 56z" fill="url(#stormCloud)"/>
            </g>
            <polygon points="51,54 39,71 48,71 44,86 60,65 50,65" fill="#FACC15"/>
            <line class="svg-rain-drop" x1="31" y1="64" x2="27" y2="76" stroke="#38BDF8" stroke-width="3.6" stroke-linecap="round"/>
            <line class="svg-rain-drop" x1="67" y1="64" x2="63" y2="76" stroke="#38BDF8" stroke-width="3.6" stroke-linecap="round"/>
          </svg>`;

      case "snow":
        return `
          <svg viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path class="svg-cloud-float" d="M24 58h48a14 14 0 0 0 1.9-27.86A20.5 20.5 0 0 0 33.4 33 12.5 12.5 0 0 0 24 58z" fill="#E2E8F0"/>
            <g fill="#E0F2FE">
              <circle class="svg-rain-drop" cx="34" cy="70" r="3.5"/>
              <circle class="svg-rain-drop" cx="50" cy="74" r="3.5"/>
              <circle class="svg-rain-drop" cx="65" cy="70" r="3.5"/>
            </g>
          </svg>`;

      case "mist":
        return `
          <svg viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path class="svg-cloud-float" d="M25 54h46a13 13 0 0 0 1.8-25.86A19 19 0 0 0 34.5 31 11.5 11.5 0 0 0 25 54z" fill="#CBD5E1"/>
            <g stroke="#94A3B8" stroke-width="4" stroke-linecap="round">
              <line x1="20" y1="65" x2="76" y2="65"/>
              <line x1="28" y1="74" x2="68" y2="74"/>
              <line x1="22" y1="83" x2="60" y2="83"/>
            </g>
          </svg>`;

      case "cloud":
      default:
        return `
          <svg viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="ovBack" x1="36" y1="22" x2="82" y2="58" gradientUnits="userSpaceOnUse">
                <stop stop-color="#CBD5E1"/>
                <stop offset="1" stop-color="#94A3B8"/>
              </linearGradient>
              <linearGradient id="ovFront" x1="16" y1="34" x2="74" y2="74" gradientUnits="userSpaceOnUse">
                <stop stop-color="#F8FAFC"/>
                <stop offset="1" stop-color="#CBD5E1"/>
              </linearGradient>
            </defs>
            <path d="M40 54h34a11 11 0 0 0 1.5-21.9A15.5 15.5 0 0 0 46 34a10 10 0 0 0-6 20z" fill="url(#ovBack)" fill-opacity="0.9"/>
            <g class="svg-cloud-float">
              <path d="M22 72h46a14 14 0 0 0 1.9-27.86A20 20 0 0 0 31.4 47 12.5 12.5 0 0 0 22 72z" fill="url(#ovFront)"/>
            </g>
          </svg>`;
    }
  }

  /* ------------------------------------------------------------------------
     Theme Management: Light (亮) / Dark (暗) / System (系統)
     ------------------------------------------------------------------------ */
  const systemDarkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function applyTheme(mode) {
    state.themeMode = mode;
    const resolved = mode === "system" ? (systemDarkQuery.matches ? "dark" : "light") : mode;
    state.resolvedTheme = resolved;

    dom.html.dataset.themeMode = mode;
    dom.html.dataset.theme = resolved;

    dom.themeButtons.forEach((btn) => {
      const isSelected = btn.dataset.themeOption === mode;
      btn.classList.toggle("active", isSelected);
      btn.setAttribute("aria-checked", String(isSelected));
    });

    try {
      localStorage.setItem(STORAGE_THEME_KEY, mode);
    } catch (_) {}

    // Re-render SVG chart so label/grid colors match the active theme cleanly
    if (state.dailyForecast.length > 0) {
      renderChart();
    }
  }

  function initTheme() {
    let saved = "system";
    try {
      const s = localStorage.getItem(STORAGE_THEME_KEY);
      if (s === "light" || s === "dark" || s === "system") saved = s;
    } catch (_) {}

    applyTheme(saved);

    systemDarkQuery.addEventListener("change", () => {
      if (state.themeMode === "system") {
        applyTheme("system");
      }
    });

    dom.themeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        applyTheme(btn.dataset.themeOption);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Live Date & Time Clock (updates every second)
     ------------------------------------------------------------------------ */
  function updateClock() {
    const now = new Date();
    const tzMs = state.tzOffsetSec * 1000;
    const local = new Date(now.getTime() + tzMs);

    const year = local.getUTCFullYear();
    const month = local.getUTCMonth() + 1;
    const day = local.getUTCDate();
    const weekday = formatWeekday(local.getUTCDay());

    const hh = String(local.getUTCHours()).padStart(2, "0");
    const mm = String(local.getUTCMinutes()).padStart(2, "0");
    const ss = String(local.getUTCSeconds()).padStart(2, "0");

    const dateText = `${year}年${month}月${day}日 ${weekday}`;
    const timeText = `${hh}:${mm}:${ss}`;

    dom.headerDate.textContent = dateText;
    dom.headerTime.textContent = timeText;
    dom.heroDate.textContent = dateText;
    dom.heroTime.textContent = timeText;

    const offsetHours = state.tzOffsetSec / 3600;
    if (offsetHours === 8) {
      dom.headerTz.textContent = "台灣時間 GMT+8";
    } else {
      const sign = offsetHours >= 0 ? "+" : "";
      dom.headerTz.textContent = `當地時間 GMT${sign}${offsetHours}`;
    }
  }

  /* ------------------------------------------------------------------------
     Fixed City Background Crossfade
     ------------------------------------------------------------------------ */
  let bgRequestToken = 0;

  function setCityBackdrop(imagePath) {
    const url = imagePath || "images/taipei.jpg";
    const token = ++bgRequestToken;

    const applyBg = (resolvedUrl) => {
      if (token !== bgRequestToken) return;
      const nextSlot = state.activeBgSlot === "a" ? "b" : "a";
      const nextEl = nextSlot === "a" ? dom.bgA : dom.bgB;
      const currEl = state.activeBgSlot === "a" ? dom.bgA : dom.bgB;
      nextEl.style.backgroundImage = `url("${resolvedUrl}")`;
      nextEl.classList.add("active");
      currEl.classList.remove("active");
      state.activeBgSlot = nextSlot;
    };

    // Preload before crossfading so there is never a flash
    const img = new Image();
    img.onload = () => applyBg(url);
    img.onerror = () => applyBg("images/taipei.jpg");
    img.src = url;
  }

  /* ------------------------------------------------------------------------
     Real-time Atmospheric Canvas (Rain streaks / Snowflakes / Lightning)
     ------------------------------------------------------------------------ */
  const weatherParticles = {
    ctx: null,
    w: 0,
    h: 0,
    items: [],
    rafId: null,
    lightningTimer: null,

    init() {
      this.ctx = dom.weatherCanvas.getContext("2d");
      this.resize();
      window.addEventListener("resize", () => this.resize());
      this.loop();
    },

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      dom.weatherCanvas.width = Math.floor(this.w * dpr);
      dom.weatherCanvas.height = Math.floor(this.h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.rebuild();
    },

    rebuild() {
      this.items = [];
      if (state.weatherMood === "rainy") {
        const count = Math.min(130, Math.floor(this.w / 10));
        for (let i = 0; i < count; i++) {
          this.items.push({
            type: "rain",
            x: Math.random() * this.w,
            y: Math.random() * this.h,
            len: 14 + Math.random() * 20,
            speed: 11 + Math.random() * 9,
            wind: -1.8 - Math.random() * 1.4,
            alpha: 0.18 + Math.random() * 0.34
          });
        }
      } else if (state.isSnow) {
        const count = Math.min(80, Math.floor(this.w / 18));
        for (let i = 0; i < count; i++) {
          this.items.push({
            type: "snow",
            x: Math.random() * this.w,
            y: Math.random() * this.h,
            r: 1.5 + Math.random() * 2.8,
            speed: 0.9 + Math.random() * 1.5,
            drift: Math.random() * Math.PI * 2,
            alpha: 0.4 + Math.random() * 0.45
          });
        }
      }

      if (this.lightningTimer) {
        clearInterval(this.lightningTimer);
        this.lightningTimer = null;
      }
      if (state.isThunderstorm) {
        this.lightningTimer = setInterval(() => {
          if (Math.random() < 0.45) {
            dom.lightningFlash.classList.remove("flash");
            void dom.lightningFlash.offsetWidth;
            dom.lightningFlash.classList.add("flash");
          }
        }, 5500);
      }
    },

    loop() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);

      if (this.items.length > 0) {
        const isLight = state.resolvedTheme === "light";
        for (const p of this.items) {
          if (p.type === "rain") {
            ctx.beginPath();
            ctx.strokeStyle = isLight
              ? `rgba(30, 64, 175, ${p.alpha * 0.65})`
              : `rgba(186, 230, 253, ${p.alpha})`;
            ctx.lineWidth = 1.25;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x + p.wind * 1.6, p.y + p.len);
            ctx.stroke();

            p.x += p.wind;
            p.y += p.speed;
            if (p.y > this.h + 24) {
              p.y = -24;
              p.x = Math.random() * (this.w + 120);
            }
            if (p.x < -30) {
              p.x = this.w + 20;
            }
          } else if (p.type === "snow") {
            p.drift += 0.02;
            p.x += Math.sin(p.drift) * 0.65;
            p.y += p.speed;
            if (p.y > this.h + 10) {
              p.y = -10;
              p.x = Math.random() * this.w;
            }
            ctx.beginPath();
            ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      this.rafId = requestAnimationFrame(() => this.loop());
    }
  };

  /* ------------------------------------------------------------------------
     City Navigation Pills (Region Filter)
     ------------------------------------------------------------------------ */
  function renderCityPills() {
    const region = state.currentRegion;
    const filtered = TAIWAN_CITIES.filter((c) => {
      if (region === "all") return true;
      if (region === "major") return c.major;
      return c.region === region;
    });

    dom.cityPills.innerHTML = filtered
      .map((city) => {
        const isActive = state.currentCity && state.currentCity.id === city.id;
        return `<button type="button" class="city-pill${isActive ? " active" : ""}" data-city-id="${city.id}">${city.name}</button>`;
      })
      .join("");
  }

  function initCityNav() {
    dom.regionTabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".region-tab");
      if (!btn) return;
      state.currentRegion = btn.dataset.region;
      dom.regionTabs.querySelectorAll(".region-tab").forEach((t) => {
        const active = t === btn;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      renderCityPills();
    });

    dom.cityPills.addEventListener("click", (e) => {
      const pill = e.target.closest(".city-pill");
      if (!pill) return;
      const city = TAIWAN_CITIES.find((c) => c.id === pill.dataset.cityId);
      if (city) {
        selectCity(city);
      }
    });

    renderCityPills();
  }

  /* ------------------------------------------------------------------------
     City Search (Local Taiwan 22 Cities + 10 Spots + OpenWeather Geocoding)
     ------------------------------------------------------------------------ */
  function matchLocalPlaces(rawQuery) {
    const q = normalizeQuery(rawQuery);
    if (!q) return TAIWAN_CITIES.slice(0, 8);

    const scored = [];
    for (const place of ALL_LOCAL_PLACES) {
      const nName = normalizeQuery(place.name);
      const nEn = normalizeQuery(place.en);
      const nRegion = normalizeQuery(place.regionLabel);
      const nLandmark = normalizeQuery(place.landmark);
      const aliases = (place.aliases || []).map(normalizeQuery);

      let score = 0;
      if (nName === q || aliases.includes(q)) score = 100;
      else if (nName.startsWith(q) || aliases.some((a) => a.startsWith(q))) score = 80;
      else if (nName.includes(q) || aliases.some((a) => a.includes(q))) score = 65;
      else if (nEn.includes(q)) score = 55;
      else if (nRegion.includes(q) || nLandmark.includes(q)) score = 40;

      if (score > 0) scored.push({ place, score });
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.map((s) => s.place).slice(0, 8);
  }

  function renderSearchDropdown(items, remoteLoading = false, query = "") {
    state.searchResults = items;
    state.searchHighlightIdx = items.length > 0 ? 0 : -1;

    if (items.length === 0 && !remoteLoading) {
      dom.searchDropdown.innerHTML = `<div class="search-empty">找不到符合「${escapeHtml(query)}」的城市，請試試台北、高雄、花蓮或英文城市名稱</div>`;
      dom.searchDropdown.classList.remove("hidden");
      dom.searchInput.setAttribute("aria-expanded", "true");
      return;
    }

    let html = items
      .map((item, idx) => {
        const sub = item.landmark || `${item.lat.toFixed(2)}°N, ${item.lon.toFixed(2)}°E`;
        const badge = item.regionLabel || item.country || "城市";
        return `
          <button type="button" class="search-option${idx === 0 ? " highlighted" : ""}" role="option" data-result-idx="${idx}">
            <span class="search-opt-main">
              <span class="search-opt-name">${escapeHtml(item.name)}</span>
              <span class="search-opt-sub">${escapeHtml(sub)}</span>
            </span>
            <span class="search-opt-badge">${escapeHtml(badge)}</span>
          </button>`;
      })
      .join("");

    if (remoteLoading) {
      html += `<div class="search-empty">正在透過 OpenWeather 搜尋更多全球城市…</div>`;
    }

    dom.searchDropdown.innerHTML = html;
    dom.searchDropdown.classList.remove("hidden");
    dom.searchInput.setAttribute("aria-expanded", "true");
  }

  function closeSearchDropdown() {
    dom.searchDropdown.classList.add("hidden");
    dom.searchInput.setAttribute("aria-expanded", "false");
    state.searchHighlightIdx = -1;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function searchRemoteCities(query) {
    try {
      const url = `${GEO_URL}?q=${encodeURIComponent(query)}&limit=5&appid=${API_KEY}`;
      const res = await fetch(url);
      if (!res.ok) return [];
      const data = await res.json();
      if (!Array.isArray(data)) return [];
      return data.map((g, i) => {
        const zhName = g.local_names?.zh_tw || g.local_names?.zh || g.name;
        const country = g.country || "";
        const nearestTw = country === "TW" ? findNearestTaiwanCity(g.lat, g.lon) : null;
        return {
          id: `geo-${g.lat.toFixed(3)}-${g.lon.toFixed(3)}-${i}`,
          name: zhName,
          en: g.name,
          region: nearestTw ? nearestTw.region : "global",
          regionLabel: country === "TW" ? "台灣地區" : (country || "全球城市"),
          country,
          lat: g.lat,
          lon: g.lon,
          image: nearestTw ? nearestTw.image : "images/taipei.jpg",
          landmark: g.state ? `${g.state} · ${country}` : `${country} (${g.lat.toFixed(2)}°, ${g.lon.toFixed(2)}°)`
        };
      });
    } catch (_) {
      return [];
    }
  }

  function findNearestTaiwanCity(lat, lon) {
    let best = TAIWAN_CITIES[0];
    let bestDist = Infinity;
    for (const c of TAIWAN_CITIES) {
      const d = Math.hypot(c.lat - lat, c.lon - lon);
      if (d < bestDist) {
        bestDist = d;
        best = c;
      }
    }
    return best;
  }

  function initSearch() {
    const input = dom.searchInput;

    input.addEventListener("focus", () => {
      const val = input.value.trim();
      const matches = matchLocalPlaces(val);
      renderSearchDropdown(matches, false, val);
    });

    input.addEventListener("input", () => {
      const val = input.value.trim();
      dom.searchClearBtn.classList.toggle("hidden", val.length === 0);

      const localMatches = matchLocalPlaces(val);
      if (state.geoDebounceTimer) clearTimeout(state.geoDebounceTimer);

      if (val.length >= 2 && localMatches.length === 0) {
        renderSearchDropdown([], true, val);
        state.geoDebounceTimer = setTimeout(async () => {
          const remote = await searchRemoteCities(val);
          if (input.value.trim() === val) {
            renderSearchDropdown(remote, false, val);
          }
        }, 360);
      } else {
        renderSearchDropdown(localMatches, false, val);
      }
    });

    input.addEventListener("keydown", async (e) => {
      if (e.key === "Escape") {
        closeSearchDropdown();
        input.blur();
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (state.searchResults.length > 0) {
          state.searchHighlightIdx = (state.searchHighlightIdx + 1) % state.searchResults.length;
          updateDropdownHighlight();
        }
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        if (state.searchResults.length > 0) {
          state.searchHighlightIdx = (state.searchHighlightIdx - 1 + state.searchResults.length) % state.searchResults.length;
          updateDropdownHighlight();
        }
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        const picked = state.searchResults[state.searchHighlightIdx] || state.searchResults[0];
        if (picked) {
          selectCity(picked);
          input.value = "";
          dom.searchClearBtn.classList.add("hidden");
          closeSearchDropdown();
          input.blur();
        } else if (input.value.trim().length >= 2) {
          const remote = await searchRemoteCities(input.value.trim());
          if (remote.length > 0) {
            selectCity(remote[0]);
            input.value = "";
            dom.searchClearBtn.classList.add("hidden");
            closeSearchDropdown();
            input.blur();
          } else {
            renderSearchDropdown([], false, input.value.trim());
          }
        }
      }
    });

    dom.searchDropdown.addEventListener("mousedown", (e) => {
      const opt = e.target.closest(".search-option");
      if (!opt) return;
      const idx = Number(opt.dataset.resultIdx);
      const picked = state.searchResults[idx];
      if (picked) {
        selectCity(picked);
        input.value = "";
        dom.searchClearBtn.classList.add("hidden");
        closeSearchDropdown();
      }
    });

    dom.searchClearBtn.addEventListener("click", () => {
      input.value = "";
      dom.searchClearBtn.classList.add("hidden");
      input.focus();
      renderSearchDropdown(matchLocalPlaces(""), false, "");
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".search-wrapper")) {
        closeSearchDropdown();
      }
    });

    // Browser Geolocation button
    dom.geoLocateBtn.addEventListener("click", () => {
      if (!navigator.geolocation) {
        showBanner("您的瀏覽器不支援地理定位功能。");
        return;
      }
      dom.geoLocateBtn.classList.add("spinning");
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          dom.geoLocateBtn.classList.remove("spinning");
          const { latitude, longitude } = pos.coords;
          const nearest = findNearestTaiwanCity(latitude, longitude);
          const dist = Math.hypot(nearest.lat - latitude, nearest.lon - longitude);
          if (dist < 0.8) {
            selectCity(nearest);
          } else {
            selectCity({
              id: `my-loc`,
              name: "目前所在位置",
              en: "Current Location",
              region: "global",
              regionLabel: "GPS 定位",
              lat: latitude,
              lon: longitude,
              image: nearest.image,
              landmark: `定位座標 ${latitude.toFixed(3)}°N, ${longitude.toFixed(3)}°E`
            });
          }
        },
        () => {
          dom.geoLocateBtn.classList.remove("spinning");
          showBanner("無法取得您的位置，請允許定位權限或直接搜尋城市。");
        },
        { timeout: 8000 }
      );
    });
  }

  function updateDropdownHighlight() {
    dom.searchDropdown.querySelectorAll(".search-option").forEach((el, idx) => {
      el.classList.toggle("highlighted", idx === state.searchHighlightIdx);
      if (idx === state.searchHighlightIdx) {
        el.scrollIntoView({ block: "nearest" });
      }
    });
  }

  /* ------------------------------------------------------------------------
     Banner Helpers
     ------------------------------------------------------------------------ */
  function showBanner(message) {
    dom.statusBannerText.textContent = message;
    dom.statusBanner.classList.remove("hidden");
  }

  function hideBanner() {
    dom.statusBanner.classList.add("hidden");
  }

  /* ------------------------------------------------------------------------
     Fetch Live Weather + 5-Day Forecast from OpenWeatherMap
     ------------------------------------------------------------------------ */
  async function loadWeatherForCity(city) {
    if (!city) return;
    state.isLoading = true;
    hideBanner();
    dom.dashboardMain.classList.add("is-loading");
    dom.refreshBtn.classList.add("spinning");

    // Immediately update city identity, fixed city background photo, and Google Map
    dom.cityName.textContent = city.name;
    dom.cityRegionBadge.textContent = city.regionLabel || "台灣";
    dom.cityLandmark.textContent = city.landmark || "";
    dom.heroPhotoTag.textContent = `固定實景背景・${city.name}`;
    dom.footerCityCredit.textContent = `當前城市背景：${city.name}（${city.landmark || "固定高畫質實景"}）`;
    setCityBackdrop(city.image);
    updateGoogleMap(city);
    renderCityPills();

    const weatherUrl = `${CURRENT_WEATHER_URL}?lat=${city.lat}&lon=${city.lon}&appid=${API_KEY}&units=metric&lang=zh_tw`;
    const forecastUrl = `${FORECAST_URL}?lat=${city.lat}&lon=${city.lon}&appid=${API_KEY}&units=metric&lang=zh_tw`;

    try {
      const [currRes, fcRes] = await Promise.all([fetch(weatherUrl), fetch(forecastUrl)]);
      if (!currRes.ok || !fcRes.ok) {
        throw new Error(`API 回應異常 (${currRes.status}/${fcRes.status})`);
      }

      const [currData, fcData] = await Promise.all([currRes.json(), fcRes.json()]);
      state.currentWeatherData = currData;
      state.tzOffsetSec = typeof currData.timezone === "number" ? currData.timezone : 28800;

      // Aggregate forecast into 5 local calendar days + next 24h (8 x 3-hour slots)
      const { daily, hourly } = processForecastData(fcData, currData, state.tzOffsetSec);
      state.dailyForecast = daily;
      state.hourlyForecast = hourly;

      updateClock();
      renderCurrentWeather(currData, daily, hourly);
      renderChart();
      render5DayCards(daily);
      renderHourlyStrip(hourly);
    } catch (err) {
      console.error("Weather fetch error:", err);
      showBanner(`取得「${city.name}」氣象資料失敗，請檢查網路連線後重試。（${err.message}）`);
    } finally {
      state.isLoading = false;
      dom.dashboardMain.classList.remove("is-loading");
      dom.refreshBtn.classList.remove("spinning");
    }
  }

  /* ------------------------------------------------------------------------
     Process 5-Day / 3-Hour Forecast Data using Accurate Local Calendar Dates
     ------------------------------------------------------------------------ */
  function processForecastData(fcData, currData, tzOffsetSec) {
    const list = Array.isArray(fcData?.list) ? fcData.list : [];
    const todayKey = getDateKeyFromUnix(Math.floor(Date.now() / 1000), tzOffsetSec);

    const groups = new Map();
    for (const item of list) {
      const key = getDateKeyFromUnix(item.dt, tzOffsetSec);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    }

    const sortedKeys = Array.from(groups.keys()).sort();
    // Pick 5 days starting from today (or first available key)
    const fiveKeys = sortedKeys.slice(0, 5);

    const daily = fiveKeys.map((dateKey, idx) => {
      const slots = groups.get(dateKey);
      let minTemp = Infinity;
      let maxTemp = -Infinity;
      let maxPop = 0;
      let humSum = 0;
      let maxWind = 0;

      for (const s of slots) {
        const tMin = s.main?.temp_min ?? s.main?.temp;
        const tMax = s.main?.temp_max ?? s.main?.temp;
        if (tMin < minTemp) minTemp = tMin;
        if (tMax > maxTemp) maxTemp = tMax;
        if ((s.pop || 0) > maxPop) maxPop = s.pop || 0;
        humSum += s.main?.humidity || 0;
        if ((s.wind?.speed || 0) > maxWind) maxWind = s.wind?.speed || 0;
      }

      // Include current live temp in today's range so today's high/low is consistent with current temp
      if (dateKey === todayKey && currData?.main) {
        minTemp = Math.min(minTemp, currData.main.temp_min ?? currData.main.temp, currData.main.temp);
        maxTemp = Math.max(maxTemp, currData.main.temp_max ?? currData.main.temp, currData.main.temp);
      }

      // Pick representative weather slot: prefer closest to 12:00-15:00 local time
      let rep = slots[Math.floor(slots.length / 2)];
      let bestHourDiff = Infinity;
      for (const s of slots) {
        const localHour = new Date((s.dt + tzOffsetSec) * 1000).getUTCHours();
        const diff = Math.abs(localHour - 13);
        if (diff < bestHourDiff) {
          bestHourDiff = diff;
          rep = s;
        }
      }
      // If a rainy slot has pop >= 0.5 and rep isn't rain, reflect rain
      const rainySlot = slots.find((s) => (s.weather?.[0]?.id || 800) < 600 && (s.pop || 0) >= 0.45);
      if (rainySlot && (rep.weather?.[0]?.id || 800) >= 600) {
        rep = rainySlot;
      }

      const [yy, mm, dd] = dateKey.split("-").map(Number);
      const localDateObj = new Date(Date.UTC(yy, mm - 1, dd));
      const weekday = dateKey === todayKey ? "今天" : (idx === 1 && fiveKeys[0] === todayKey ? "明天" : formatWeekday(localDateObj.getUTCDay()));

      const wObj = rep.weather?.[0] || { id: 800, description: "晴", icon: "01d" };
      const dayIcon = (wObj.icon || "01d").replace(/n$/, "d");
      const classified = classifyWeather(wObj.id, dayIcon);

      return {
        dateKey,
        shortDate: `${mm}/${dd}`,
        weekday,
        minTemp: Math.round(minTemp),
        maxTemp: Math.round(maxTemp),
        pop: Math.round(maxPop * 100),
        humidity: Math.round(humSum / slots.length),
        wind: maxWind.toFixed(1),
        description: wObj.description,
        iconKind: classified.iconKind,
        categoryLabel: classified.categoryLabel
      };
    });

    const hourly = list.slice(0, 8).map((s) => {
      const wObj = s.weather?.[0] || { id: 800, description: "晴", icon: "01d" };
      const classified = classifyWeather(wObj.id, wObj.icon);
      return {
        time: formatLocalFromUnix(s.dt, tzOffsetSec),
        temp: Math.round(s.main?.temp ?? 0),
        pop: Math.round((s.pop || 0) * 100),
        description: wObj.description,
        iconKind: classified.iconKind
      };
    });

    return { daily, hourly };
  }

  /* ------------------------------------------------------------------------
     Render Current Weather Hero & Metrics
     ------------------------------------------------------------------------ */
  function renderCurrentWeather(currData, daily, hourly) {
    const weather = currData.weather?.[0] || { id: 800, description: "晴天", icon: "01d" };
    const classified = classifyWeather(weather.id, weather.icon);

    // Apply atmospheric weather mood to <html> & particle canvas
    state.weatherMood = classified.mood;
    state.isThunderstorm = classified.isThunderstorm;
    state.isSnow = classified.isSnow;
    dom.html.dataset.weather = classified.mood;
    weatherParticles.rebuild();

    // Weather category badge (晴天 / 陰天 / 下雨)
    dom.weatherCategoryPill.className = `weather-category-pill ${classified.pillClass}`;
    dom.weatherCategoryText.textContent = classified.categoryLabel;

    // Animated SVG artwork
    dom.heroWeatherArt.innerHTML = renderWeatherSvg(classified.iconKind);

    // Temperatures
    const temp = Math.round(currData.main?.temp ?? 0);
    const feels = Math.round(currData.main?.feels_like ?? temp);
    const todayMax = daily[0]?.maxTemp ?? Math.round(currData.main?.temp_max ?? temp);
    const todayMin = daily[0]?.minTemp ?? Math.round(currData.main?.temp_min ?? temp);

    dom.currentTemp.textContent = temp;
    dom.weatherDesc.textContent = weather.description;
    dom.feelsLike.textContent = `體感 ${feels}°C`;
    dom.todayHiLo.textContent = `最高 ${todayMax}° / 最低 ${todayMin}°`;

    // Rain probability (max of next 12h = first 4 slots, fallback to today's max)
    const next12h = hourly.slice(0, 4);
    const maxPop12h = next12h.length > 0
      ? Math.max(...next12h.map((h) => h.pop))
      : (daily[0]?.pop ?? 0);
    const displayPop = classified.mood === "rainy" ? Math.max(maxPop12h, 70) : maxPop12h;

    dom.heroPopValue.textContent = `${displayPop}%`;
    dom.heroPopBar.style.width = `${displayPop}%`;
    dom.heroPopWindow.textContent = classified.mood === "rainy" ? "目前降雨中" : "未來 12 小時最高";

    if (displayPop >= 70) {
      dom.heroPopAdvice.textContent = "務必攜帶雨具";
    } else if (displayPop >= 40) {
      dom.heroPopAdvice.textContent = "建議備妥雨傘";
    } else if (displayPop >= 20) {
      dom.heroPopAdvice.textContent = "零星短暫雨機率";
    } else {
      dom.heroPopAdvice.textContent = "降雨機率低";
    }

    // Updated timestamp
    const nowTime = formatLocalFromUnix(Math.floor(Date.now() / 1000), state.tzOffsetSec);
    dom.heroUpdatedAt.textContent = `即時觀測更新：${nowTime}`;

    // 6 Detailed Metrics
    const humidity = currData.main?.humidity ?? 0;
    dom.metricHumidity.textContent = `${humidity}%`;
    dom.metricHumidityNote.textContent = humidity >= 80 ? "空氣潮濕" : (humidity <= 45 ? "空氣偏乾" : "濕度適中舒適");

    const windSpeed = currData.wind?.speed ?? 0;
    const windDir = getWindDirectionZh(currData.wind?.deg);
    dom.metricWind.textContent = `${windSpeed.toFixed(1)} m/s`;
    dom.metricWindDir.textContent = `${windDir}・${getBeaufortScale(windSpeed)}`;

    const clouds = currData.clouds?.all ?? 0;
    dom.metricClouds.textContent = `${clouds}%`;
    dom.metricCloudsNote.textContent = clouds >= 75 ? "厚重雲層覆蓋" : (clouds >= 30 ? "多雲透光" : "天空晴朗開闊");

    const visKm = ((currData.visibility ?? 10000) / 1000).toFixed(1);
    dom.metricVisibility.textContent = `${visKm} km`;
    dom.metricVisibilityNote.textContent = Number(visKm) >= 8 ? "能見度極佳" : (Number(visKm) >= 4 ? "能見度普通" : "能見度偏低，行車留意");

    const pressure = currData.main?.pressure ?? 1013;
    dom.metricPressure.textContent = `${pressure} hPa`;
    dom.metricPressureNote.textContent = pressure >= 1018 ? "高壓穩定" : (pressure <= 1005 ? "氣壓偏低" : "標準氣壓");

    if (currData.sys?.sunrise && currData.sys?.sunset) {
      const sr = formatLocalFromUnix(currData.sys.sunrise, state.tzOffsetSec);
      const ss = formatLocalFromUnix(currData.sys.sunset, state.tzOffsetSec);
      const dayMins = Math.max(0, Math.round((currData.sys.sunset - currData.sys.sunrise) / 60));
      const dh = Math.floor(dayMins / 60);
      const dm = dayMins % 60;
      dom.metricSun.textContent = `${sr} / ${ss}`;
      dom.metricDaylight.textContent = `今日日照 ${dh} 小時 ${dm} 分`;
    } else {
      dom.metricSun.textContent = "--:-- / --:--";
      dom.metricDaylight.textContent = "暫無日出日落資料";
    }
  }

  /* ------------------------------------------------------------------------
     Interactive Responsive SVG Chart (5-Day High/Low Temp + Rain PoP | 24h)
     ------------------------------------------------------------------------ */
  function buildSmoothPath(points) {
    if (points.length === 0) return "";
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
    let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i === 0 ? i : i - 1];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2 < points.length ? i + 2 : i + 1];
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d;
  }

  function renderChart() {
    const svg = dom.chartSvg;
    const is5Day = state.chartMode === "5day";
    const items = is5Day ? state.dailyForecast : state.hourlyForecast;
    if (!items || items.length === 0) {
      svg.innerHTML = "";
      return;
    }

    // Update legend & subtitle
    if (is5Day) {
      dom.chartSubtitle.textContent = "未來五天每日最高溫／最低溫變化曲線與降雨機率長條分佈";
      dom.chartLegend.innerHTML = `
        <span class="legend-item"><i class="dot dot-high"></i>最高溫</span>
        <span class="legend-item"><i class="dot dot-low"></i>最低溫</span>
        <span class="legend-item"><i class="dot dot-pop"></i>降雨機率</span>`;
    } else {
      dom.chartSubtitle.textContent = "未來 24 小時逐三小時氣溫走勢與降雨機率分佈";
      dom.chartLegend.innerHTML = `
        <span class="legend-item"><i class="dot dot-high"></i>預報氣溫</span>
        <span class="legend-item"><i class="dot dot-pop"></i>降雨機率</span>`;
    }

    const styles = getComputedStyle(document.documentElement);
    const cGrid = styles.getPropertyValue("--chart-grid").trim();
    const cLabel = styles.getPropertyValue("--chart-label").trim();
    const cSub = styles.getPropertyValue("--chart-sublabel").trim();
    const cHigh = styles.getPropertyValue("--chart-high").trim();
    const cLow = styles.getPropertyValue("--chart-low").trim();
    const cPopFill = styles.getPropertyValue("--chart-pop-fill").trim();
    const cPopStroke = styles.getPropertyValue("--chart-pop-stroke").trim();
    const cAreaTop = styles.getPropertyValue("--chart-area-top").trim();
    const cAreaBottom = styles.getPropertyValue("--chart-area-bottom").trim();

    const W = 920;
    const H = 310;
    const padL = 56;
    const padR = 44;
    const padT = 36;
    const padB = 64;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const allTemps = is5Day
      ? items.flatMap((d) => [d.maxTemp, d.minTemp])
      : items.map((h) => h.temp);

    let minT = Math.min(...allTemps);
    let maxT = Math.max(...allTemps);
    if (maxT - minT < 6) {
      minT -= 3;
      maxT += 3;
    } else {
      minT -= 2;
      maxT += 2;
    }
    const spanT = maxT - minT;

    const getX = (idx) => {
      if (items.length === 1) return padL + plotW / 2;
      return padL + (plotW / (items.length - 1)) * idx;
    };

    const getY = (temp) => padT + ((maxT - temp) / spanT) * (plotH - 22);
    const baseY = padT + plotH;

    // Horizontal grid lines (4 levels)
    let gridHtml = "";
    for (let i = 0; i <= 3; i++) {
      const ratio = i / 3;
      const y = padT + ratio * (plotH - 22);
      const tVal = Math.round(maxT - ratio * spanT);
      gridHtml += `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="${cGrid}" stroke-dasharray="4 5" stroke-width="1"/>
        <text x="${padL - 12}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="${cSub}" font-size="12" font-family="JetBrains Mono, monospace">${tVal}°</text>`;
    }

    // Rain probability bars (max height ~42% of plot height so they never clash with lines)
    const barW = is5Day ? 38 : 26;
    const maxBarH = plotH * 0.42;
    let barsHtml = "";
    items.forEach((d, i) => {
      const x = getX(i);
      const barH = Math.max(d.pop > 0 ? 6 : 0, (d.pop / 100) * maxBarH);
      const y = baseY - barH;
      if (barH > 0) {
        barsHtml += `
          <rect x="${(x - barW / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${barH.toFixed(1)}" rx="6" fill="${cPopFill}" stroke="${cPopStroke}" stroke-width="1"/>`;
      }
      barsHtml += `
        <text x="${x.toFixed(1)}" y="${(baseY + 20).toFixed(1)}" text-anchor="middle" fill="${cLabel}" font-size="13" font-weight="700">${escapeHtml(is5Day ? d.weekday : d.time)}</text>
        <text x="${x.toFixed(1)}" y="${(baseY + 38).toFixed(1)}" text-anchor="middle" fill="${cSub}" font-size="11.5" font-family="JetBrains Mono, monospace">${is5Day ? `${d.shortDate} · 💧${d.pop}%` : `💧${d.pop}%`}</text>`;
    });

    let curvesHtml = "";
    let dotsHtml = "";

    if (is5Day) {
      const hiPts = items.map((d, i) => ({ x: getX(i), y: getY(d.maxTemp), val: d.maxTemp }));
      const loPts = items.map((d, i) => ({ x: getX(i), y: getY(d.minTemp), val: d.minTemp }));
      const hiPath = buildSmoothPath(hiPts);
      const loPath = buildSmoothPath(loPts);

      // Ribbon area between high & low curves
      const loReversed = [...loPts].reverse();
      const areaPath = `${hiPath} L ${loReversed[0].x.toFixed(1)} ${loReversed[0].y.toFixed(1)} ${buildSmoothPath(loReversed).replace(/^M/, "L")} Z`;

      curvesHtml = `
        <defs>
          <linearGradient id="tempRibbonGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${cAreaTop}"/>
            <stop offset="100%" stop-color="${cAreaBottom}"/>
          </linearGradient>
        </defs>
        <path d="${areaPath}" fill="url(#tempRibbonGrad)" opacity="0.9"/>
        <path d="${hiPath}" fill="none" stroke="${cHigh}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="${loPath}" fill="none" stroke="${cLow}" stroke-width="3.2" stroke-linecap="round"/>`;

      hiPts.forEach((pt, i) => {
        dotsHtml += `
          <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="5.5" fill="${cHigh}" stroke="#ffffff" stroke-width="2"/>
          <text x="${pt.x.toFixed(1)}" y="${(pt.y - 13).toFixed(1)}" text-anchor="middle" fill="${cHigh}" font-size="13.5" font-weight="800" font-family="JetBrains Mono, monospace">${pt.val}°</text>`;
      });

      loPts.forEach((pt, i) => {
        const hiY = hiPts[i].y;
        const labelOffset = Math.abs(pt.y - hiY) < 22 ? 22 : 20;
        dotsHtml += `
          <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="5.5" fill="${cLow}" stroke="#ffffff" stroke-width="2"/>
          <text x="${pt.x.toFixed(1)}" y="${(pt.y + labelOffset).toFixed(1)}" text-anchor="middle" fill="${cLow}" font-size="13.5" font-weight="800" font-family="JetBrains Mono, monospace">${pt.val}°</text>`;
      });
    } else {
      const pts = items.map((h, i) => ({ x: getX(i), y: getY(h.temp), val: h.temp }));
      const linePath = buildSmoothPath(pts);
      const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${baseY.toFixed(1)} L ${pts[0].x.toFixed(1)} ${baseY.toFixed(1)} Z`;

      curvesHtml = `
        <defs>
          <linearGradient id="hourlyAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${cAreaTop}"/>
            <stop offset="100%" stop-color="rgba(56, 189, 248, 0)"/>
          </linearGradient>
        </defs>
        <path d="${areaPath}" fill="url(#hourlyAreaGrad)"/>
        <path d="${linePath}" fill="none" stroke="${cHigh}" stroke-width="3.2" stroke-linecap="round"/>`;

      pts.forEach((pt) => {
        dotsHtml += `
          <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="5.2" fill="${cHigh}" stroke="#ffffff" stroke-width="2"/>
          <text x="${pt.x.toFixed(1)}" y="${(pt.y - 13).toFixed(1)}" text-anchor="middle" fill="${cHigh}" font-size="13" font-weight="800" font-family="JetBrains Mono, monospace">${pt.val}°</text>`;
      });
    }

    // Invisible interactive columns for hover tooltips
    const colW = plotW / Math.max(1, items.length - 1);
    let hitsHtml = "";
    items.forEach((_, i) => {
      const x = getX(i);
      hitsHtml += `
        <rect class="chart-hit-zone" data-idx="${i}" x="${(x - colW / 2).toFixed(1)}" y="${padT - 10}" width="${colW.toFixed(1)}" height="${plotH + 20}" fill="transparent" style="cursor:pointer"/>`;
    });

    svg.innerHTML = `
      <g class="chart-grid">${gridHtml}</g>
      <g class="chart-bars">${barsHtml}</g>
      <g class="chart-curves">${curvesHtml}</g>
      <g class="chart-dots">${dotsHtml}</g>
      <g class="chart-hits">${hitsHtml}</g>`;

    // Bind tooltip events
    svg.querySelectorAll(".chart-hit-zone").forEach((zone) => {
      const idx = Number(zone.dataset.idx);
      const showTip = () => {
        const d = items[idx];
        const ptX = getX(idx);
        const ptY = is5Day ? getY(d.maxTemp) : getY(d.temp);
        const rect = dom.chartStage.getBoundingClientRect();
        const px = (ptX / W) * rect.width;
        const py = (ptY / H) * rect.height;

        dom.chartTooltip.innerHTML = is5Day
          ? `
            <div class="tt-title">${escapeHtml(d.weekday)}（${d.shortDate}）· ${escapeHtml(d.description)}</div>
            <div class="tt-row"><span>最高溫</span><strong style="color:${cHigh}">${d.maxTemp}°C</strong></div>
            <div class="tt-row"><span>最低溫</span><strong style="color:${cLow}">${d.minTemp}°C</strong></div>
            <div class="tt-row"><span>降雨機率</span><strong>${d.pop}%</strong></div>
            <div class="tt-row"><span>平均濕度</span><strong>${d.humidity}%</strong></div>`
          : `
            <div class="tt-title">${escapeHtml(d.time)} · ${escapeHtml(d.description)}</div>
            <div class="tt-row"><span>預報氣溫</span><strong style="color:${cHigh}">${d.temp}°C</strong></div>
            <div class="tt-row"><span>降雨機率</span><strong style="color:${cLow}">${d.pop}%</strong></div>`;

        dom.chartTooltip.style.left = `${Math.max(96, Math.min(rect.width - 96, px))}px`;
        dom.chartTooltip.style.top = `${Math.max(82, py)}px`;
        dom.chartTooltip.classList.remove("hidden");
      };

      zone.addEventListener("mouseenter", showTip);
      zone.addEventListener("click", showTip);
    });

    svg.onmouseleave = () => {
      dom.chartTooltip.classList.add("hidden");
    };
  }

  /* ------------------------------------------------------------------------
     Render 5-Day Forecast Cards & Hourly Strip
     ------------------------------------------------------------------------ */
  function render5DayCards(daily) {
    if (!daily || daily.length === 0) {
      dom.forecast5DayGrid.innerHTML = "";
      return;
    }

    const weekMin = Math.min(...daily.map((d) => d.minTemp));
    const weekMax = Math.max(...daily.map((d) => d.maxTemp));
    const weekSpan = Math.max(1, weekMax - weekMin);

    dom.forecast5DayGrid.innerHTML = daily
      .map((d) => {
        const leftPct = ((d.minTemp - weekMin) / weekSpan) * 100;
        const widthPct = Math.max(12, ((d.maxTemp - d.minTemp) / weekSpan) * 100);
        return `
          <article class="day-card">
            <div class="day-card-head">
              <span class="day-weekday">${escapeHtml(d.weekday)}</span>
              <span class="day-date">${escapeHtml(d.shortDate)}</span>
            </div>
            <div class="day-icon-wrap" aria-hidden="true">${renderWeatherSvg(d.iconKind)}</div>
            <div class="day-desc">${escapeHtml(d.description)}</div>
            <div class="day-pop-pill" title="當日最高降雨機率">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>
              </svg>
              <span>降雨 ${d.pop}%</span>
            </div>
            <div class="day-temps">
              <div class="day-temp-labels">
                <span class="day-temp-lo">${d.minTemp}°</span>
                <span class="day-temp-hi">${d.maxTemp}°</span>
              </div>
              <div class="temp-range-track" aria-hidden="true">
                <div class="temp-range-bar" style="left:${leftPct.toFixed(1)}%; width:${Math.min(100 - leftPct, widthPct).toFixed(1)}%"></div>
              </div>
            </div>
            <div class="day-extra">
              <span>濕度 ${d.humidity}%</span>
              <span>風速 ${d.wind} m/s</span>
            </div>
          </article>`;
      })
      .join("");
  }

  function renderHourlyStrip(hourly) {
    if (!hourly || hourly.length === 0) {
      dom.hourlyStrip.innerHTML = "";
      return;
    }

    dom.hourlyStrip.innerHTML = hourly
      .map(
        (h) => `
        <div class="hour-card">
          <div class="hour-time">${escapeHtml(h.time)}</div>
          <div class="hour-icon" aria-hidden="true">${renderWeatherSvg(h.iconKind)}</div>
          <div class="hour-temp">${h.temp}°C</div>
          <div class="hour-pop">💧 ${h.pop}%</div>
        </div>`
      )
      .join("");
  }

  /* ------------------------------------------------------------------------
     Update Embedded City Google Map at the Bottom
     ------------------------------------------------------------------------ */
  function updateGoogleMap(city) {
    const lat = Number(city.lat).toFixed(4);
    const lon = Number(city.lon).toFixed(4);
    const latLabel = `${Math.abs(city.lat).toFixed(4)}° ${city.lat >= 0 ? "N" : "S"}`;
    const lonLabel = `${Math.abs(city.lon).toFixed(4)}° ${city.lon >= 0 ? "E" : "W"}`;

    dom.mapCityTitle.textContent = city.name;
    dom.mapCoordsText.textContent = `座標：${latLabel}, ${lonLabel}（${city.landmark || city.name}）`;
    dom.mapExternalLink.href = `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`;

    // Use coordinates + city label query for accurate zh-TW Google Map embed
    const mapQuery = encodeURIComponent(`${lat},${lon}`);
    dom.cityMapIframe.src = `https://maps.google.com/maps?q=${mapQuery}&hl=zh-TW&z=12&output=embed`;
    dom.cityMapIframe.title = `${city.name} Google 地圖`;
  }

  /* ------------------------------------------------------------------------
     City Selection & Persistence
     ------------------------------------------------------------------------ */
  function selectCity(city) {
    state.currentCity = city;
    try {
      localStorage.setItem(STORAGE_CITY_KEY, city.id);
    } catch (_) {}
    loadWeatherForCity(city);
  }

  function getInitialCity() {
    try {
      const savedId = localStorage.getItem(STORAGE_CITY_KEY);
      if (savedId) {
        const found = ALL_LOCAL_PLACES.find((c) => c.id === savedId);
        if (found) return found;
      }
    } catch (_) {}
    return TAIWAN_CITIES[0]; // 台北市
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  function init() {
    initTheme();
    initCityNav();
    initSearch();
    weatherParticles.init();

    // Chart mode toggle (5-Day vs 24h)
    dom.chartModeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.chartMode = btn.dataset.chartMode;
        dom.chartModeBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });
        dom.chartTooltip.classList.add("hidden");
        renderChart();
      });
    });

    // Refresh & retry
    dom.refreshBtn.addEventListener("click", () => loadWeatherForCity(state.currentCity));
    dom.statusRetryBtn.addEventListener("click", () => loadWeatherForCity(state.currentCity));

    // Start live clock ticking every second
    updateClock();
    setInterval(updateClock, 1000);

    // Load initial city
    selectCity(getInitialCity());
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
