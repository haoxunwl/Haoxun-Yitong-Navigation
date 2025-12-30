// 天气卡片时间自适应管理类
class WeatherCardManager {
  constructor() {
    this.weatherCard = document.querySelector('.weather-card');
    this.sunIcon = document.querySelector('.sun-icon');
    this.moonIcon = document.querySelector('.moon-icon');
    // 天气信息元素
    this.currentTemp = document.querySelector('.current-temp');
    this.weatherCondition = document.querySelector('.weather-condition');
    this.tempRange = document.querySelector('.temp-range');
    this.location = document.querySelector('.location');
    
    // 和风天气API配置
    this.weatherApiKey = '4f7bd893720e4268993b0fcfc953b401'; // 测试API密钥，生产环境请替换为自己的
    this.locationCode = '101120201'; // 莱山区的城市代码
    
    this.init();
  }
  
  init() {
    // 等待DOM加载完成后执行
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        this.getWeatherData();
        this.updateWeatherCard();
      });
    } else {
      this.getWeatherData();
      this.updateWeatherCard();
    }
    // 每小时更新一次天气和时间模式
    setInterval(() => {
      this.getWeatherData();
      this.updateWeatherCard();
    }, 3600000);
  }
  
  // 获取真实天气数据
  async getWeatherData() {
    try {
      // 使用和风天气API获取实时天气数据，使用标准API Host
      const currentWeatherUrl = `https://api.qweather.com/v7/weather/now?location=${this.locationCode}&key=${this.weatherApiKey}`;
      const forecastUrl = `https://api.qweather.com/v7/weather/3d?location=${this.locationCode}&key=${this.weatherApiKey}`;
      const locationUrl = `https://geoapi.qweather.com/v2/city/lookup?location=${this.locationCode}&key=${this.weatherApiKey}`;
      
      // 并行请求实时天气、3天预报和地理位置
      const [currentResponse, forecastResponse, locationResponse] = await Promise.all([
        fetch(currentWeatherUrl),
        fetch(forecastUrl),
        fetch(locationUrl)
      ]);
      
      const currentData = await currentResponse.json();
      const forecastData = await forecastResponse.json();
      const locationData = await locationResponse.json();
      
      console.log('天气数据:', currentData);
      console.log('预报数据:', forecastData);
      console.log('位置数据:', locationData);
      
      if (currentData.code === '200') {
        // 更新当前天气
        this.updateWeatherUI(currentData.now, forecastData.code === '200' ? forecastData.daily[0] : null);
        
        // 更新位置信息
        if (locationData.code === '200' && locationData.location && locationData.location.length > 0) {
          const loc = locationData.location[0];
          this.location.textContent = `${loc.district || loc.city || loc.name}`;
        }
      } else {
        console.error('获取天气数据失败:', currentData.code, currentData.msg);
        this.showError('天气数据获取失败，请稍后重试');
      }
    } catch (error) {
      console.error('获取天气数据失败:', error);
      this.showError('网络错误，请检查网络连接');
    }
  }
  
  // 更新天气UI显示
  updateWeatherUI(currentWeather, forecast) {
    // 更新当前温度
    if (this.currentTemp && currentWeather.temp) {
      this.currentTemp.textContent = `${currentWeather.temp}°`;
    }
    
    // 更新天气状况
    if (this.weatherCondition && currentWeather.text) {
      this.weatherCondition.textContent = currentWeather.text;
    }
    
    // 更新温度范围
    if (this.tempRange && forecast) {
      this.tempRange.textContent = `${forecast.tempMax}°/${forecast.tempMin}°`;
    }
    
    // 更新天气图标（根据天气状况）
    this.updateWeatherIcon(currentWeather.text);
  }
  
  // 更新天气图标
  updateWeatherIcon(weatherText) {
    // 简单的天气状况映射，实际项目中可以扩展更多天气类型
    const isSunny = weatherText.includes('晴');
    const isCloudy = weatherText.includes('云') || weatherText.includes('阴');
    const isRainy = weatherText.includes('雨');
    const isSnowy = weatherText.includes('雪');
    
    // 可以根据天气状况调整图标样式
    if (this.sunIcon && this.isDayTime()) {
      if (isSunny) {
        this.sunIcon.style.filter = 'brightness(1.3) drop-shadow(0 0 15px rgba(255, 255, 100, 0.8))';
      } else if (isCloudy) {
        this.sunIcon.style.filter = 'brightness(0.8) drop-shadow(0 0 10px rgba(255, 255, 255, 0.5))';
      } else {
        this.sunIcon.style.filter = 'brightness(0.5) drop-shadow(0 0 8px rgba(255, 255, 255, 0.3))';
      }
    }
  }
  
  // 显示错误信息
  showError(message) {
    // 可以在天气卡片上显示错误信息
    console.error(message);
    // 例如：this.weatherCondition.textContent = message;
  }
  
  // 检测当前时间是白天还是夜晚
  isDayTime() {
    const currentHour = new Date().getHours();
    // 定义白天时间范围（6点到18点）
    return currentHour >= 6 && currentHour < 18;
  }
  
  // 更新天气卡片样式
  updateWeatherCard() {
    if (this.isDayTime()) {
      this.setDayMode();
    } else {
      this.setNightMode();
    }
  }
  
  // 设置白天模式
  setDayMode() {
    if (this.weatherCard) {
      this.weatherCard.classList.remove('night-mode');
      this.weatherCard.classList.add('day-mode');
    }
    
    if (this.sunIcon) {
      this.sunIcon.style.opacity = '1';
      this.sunIcon.style.transform = 'scale(1) rotate(0deg)';
    }
    
    if (this.moonIcon) {
      this.moonIcon.style.opacity = '0';
      this.moonIcon.style.transform = 'scale(0.8) rotate(90deg)';
    }
  }
  
  // 设置夜晚模式
  setNightMode() {
    if (this.weatherCard) {
      this.weatherCard.classList.remove('day-mode');
      this.weatherCard.classList.add('night-mode');
    }
    
    if (this.sunIcon) {
      this.sunIcon.style.opacity = '0';
      this.sunIcon.style.transform = 'scale(0.8) rotate(-90deg)';
    }
    
    if (this.moonIcon) {
      this.moonIcon.style.opacity = '1';
      this.moonIcon.style.transform = 'scale(1) rotate(0deg)';
    }
  }
}

// 页面加载完成后初始化天气卡片管理器
document.addEventListener('DOMContentLoaded', () => {
  window.weatherCardManager = new WeatherCardManager();
});
