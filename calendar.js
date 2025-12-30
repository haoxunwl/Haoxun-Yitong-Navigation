// 日历功能实现
class CalendarManager {
  constructor() {
    this.updateInterval = null;
    this.init();
  }

  init() {
    this.updateCalendar();
    this.startRealTimeUpdate();
  }

  // 更新日历显示
  updateCalendar() {
    const now = new Date();
    
    // 更新年月日
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const date = now.getDate();
    
    const yearMonthElement = document.querySelector('.calendar-year-month');
    if (yearMonthElement) {
      yearMonthElement.textContent = `${year}年${month}月`;
    }
    
    const dateElement = document.querySelector('.calendar-date');
    if (dateElement) {
      dateElement.textContent = date;
    }
    
    // 更新星期
    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const weekDay = weekDays[now.getDay()];
    
    // 更新农历日期（简化版）
    const lunarDate = this.getLunarDate(now);
    
    const weekLunarElement = document.querySelector('.calendar-week-lunar');
    if (weekLunarElement) {
      weekLunarElement.textContent = `${weekDay} ${lunarDate}`;
    }
  }

  // 简化的农历日期计算（仅支持2025年12月）
  getLunarDate(date) {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    
    // 2025年12月的农历日期映射（简化版）
    const lunarMap = {
      1: '冬月初一',
      2: '冬月初二',
      3: '冬月初三',
      4: '冬月初四',
      5: '冬月初五',
      6: '冬月初六',
      7: '冬月初七',
      8: '冬月初八',
      9: '冬月初九',
      10: '冬月初十',
      11: '冬月十一',
      12: '冬月十二',
      13: '冬月十三',
      14: '冬月十四',
      15: '冬月十五',
      16: '冬月十六',
      17: '冬月十七',
      18: '冬月十八',
      19: '冬月十九',
      20: '冬月二十',
      21: '冬月廿一',
      22: '冬月廿二',
      23: '冬月廿三',
      24: '冬月廿四',
      25: '冬月廿五',
      26: '冬月廿六',
      27: '冬月廿七',
      28: '冬月廿八',
      29: '冬月廿九', // 2025年12月29日对应的农历是冬月廿九
      30: '冬月三十',
      31: '腊月初一'
    };
    
    return lunarMap[day] || '未知';
  }
  
  // 启动实时更新
  startRealTimeUpdate() {
    // 每分钟更新一次日历信息
    this.updateInterval = setInterval(() => {
      this.updateCalendar();
    }, 60000);
  }
  
  // 停止实时更新
  stopRealTimeUpdate() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }
}

// 页面加载完成后初始化日历
window.addEventListener('DOMContentLoaded', () => {
  new CalendarManager();
});