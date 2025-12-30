// 搜索功能和历史记录管理
class SearchManager {
  constructor() {
    this.searchInput = document.querySelector('.search-bar input');
    this.searchBtn = document.querySelector('.search-btn');
    this.searchEngineSelector = document.querySelector('.search-engine-selector');
    this.searchHistory = document.querySelector('.search-history');
    this.searchHistoryList = document.querySelector('.search-history-list');
    this.clearHistoryBtn = document.querySelector('.clear-history');
    
    this.historyKey = 'haoai_search_history';
    this.engineKey = 'haoai_search_engine';
    this.maxHistoryCount = 10;
    
    // 搜索引擎配置
    this.searchEngines = {
      baidu: {
        name: '百度',
        url: 'https://www.baidu.com/s?wd=',
        icon: 'images/icons/百度.png'
      },
      sogou: {
        name: '搜狗',
        url: 'https://www.sogou.com/web?query=',
        icon: 'images/icons/搜索.png'
      },
      '360': {
        name: '360搜索',
        url: 'https://www.so.com/s?q=',
        icon: 'images/icons/搜索.png'
      }
    };
    
    this.init();
  }
  
  init() {
    // 绑定事件
    this.searchBtn.addEventListener('click', () => this.search());
    this.searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.search();
      }
    });
    
    this.searchInput.addEventListener('focus', () => this.showHistory());
    this.searchInput.addEventListener('input', () => this.showHistory());
    
    // 点击页面其他地方隐藏历史记录
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-bar')) {
        this.hideHistory();
      }
    });
    
    // 绑定清除历史记录事件
    if (this.clearHistoryBtn) {
      this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());
    }
    
    // 绑定搜索引擎选择事件
    if (this.searchEngineSelector) {
      this.searchEngineSelector.addEventListener('change', (e) => {
        this.saveSelectedEngine(e.target.value);
        this.updateSearchIcon(e.target.value);
      });
    }
    
    // 初始化时加载历史记录和搜索引擎设置
    this.renderHistory();
    this.loadSelectedEngine();
  }
  
  // 加载选中的搜索引擎
  loadSelectedEngine() {
    try {
      const savedEngine = localStorage.getItem(this.engineKey);
      if (savedEngine && this.searchEngines[savedEngine]) {
        this.searchEngineSelector.value = savedEngine;
        this.updateSearchIcon(savedEngine);
      }
    } catch (e) {
      console.error('加载搜索引擎设置失败:', e);
    }
  }
  
  // 保存选中的搜索引擎
  saveSelectedEngine(engine) {
    try {
      localStorage.setItem(this.engineKey, engine);
    } catch (e) {
      console.error('保存搜索引擎设置失败:', e);
    }
  }
  
  // 更新搜索图标
  updateSearchIcon(engine) {
    const searchIcon = document.querySelector('.search-icon');
    if (searchIcon && this.searchEngines[engine]) {
      searchIcon.src = this.searchEngines[engine].icon;
      searchIcon.alt = this.searchEngines[engine].name + '图标';
    }
  }
  
  // 搜索功能
  search() {
    const keyword = this.searchInput.value.trim();
    if (!keyword) return;
    
    // 保存搜索历史
    this.saveHistory(keyword);
    
    // 获取当前选中的搜索引擎
    const selectedEngine = this.searchEngineSelector.value;
    const engineConfig = this.searchEngines[selectedEngine];
    
    // 生成搜索 URL
    const searchUrl = `${engineConfig.url}${encodeURIComponent(keyword)}`;
    window.open(searchUrl, '_blank');
    
    // 清空输入框
    this.searchInput.value = '';
    this.hideHistory();
  }
  
  // 保存搜索历史
  saveHistory(keyword) {
    // 获取现有历史记录
    const history = this.getHistory();
    
    // 移除重复的记录
    const filteredHistory = history.filter(item => item !== keyword);
    
    // 添加到历史记录开头
    filteredHistory.unshift(keyword);
    
    // 只保留最近10条
    const limitedHistory = filteredHistory.slice(0, this.maxHistoryCount);
    
    // 保存到本地存储
    localStorage.setItem(this.historyKey, JSON.stringify(limitedHistory));
    
    // 更新历史记录显示
    this.renderHistory();
  }
  
  // 获取搜索历史
  getHistory() {
    try {
      const history = localStorage.getItem(this.historyKey);
      return history ? JSON.parse(history) : [];
    } catch (e) {
      console.error('获取搜索历史失败:', e);
      return [];
    }
  }
  
  // 渲染搜索历史
  renderHistory() {
    const history = this.getHistory();
    this.searchHistoryList.innerHTML = '';
    
    if (history.length === 0) {
      this.searchHistoryList.innerHTML = '<li class="history-empty">暂无搜索历史</li>';
      return;
    }
    
    history.forEach((keyword, index) => {
      const li = document.createElement('li');
      li.className = 'history-item';
      li.innerHTML = `
        <span class="history-keyword">${keyword}</span>
        <button class="delete-history" data-index="${index}">×</button>
      `;
      
      // 绑定点击事件
      li.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-history')) {
          e.stopPropagation();
          this.deleteHistory(index);
        } else {
          this.searchInput.value = keyword;
          this.search();
        }
      });
      
      this.searchHistoryList.appendChild(li);
    });
  }
  
  // 删除单条历史记录
  deleteHistory(index) {
    const history = this.getHistory();
    history.splice(index, 1);
    localStorage.setItem(this.historyKey, JSON.stringify(history));
    this.renderHistory();
  }
  
  // 清除所有历史记录
  clearHistory() {
    localStorage.removeItem(this.historyKey);
    this.renderHistory();
  }
  
  // 显示历史记录
  showHistory() {
    if (this.searchHistory) {
      this.searchHistory.style.display = 'block';
    }
  }
  
  // 隐藏历史记录
  hideHistory() {
    if (this.searchHistory) {
      this.searchHistory.style.display = 'none';
    }
  }
}

// 页面加载完成后初始化
window.addEventListener('DOMContentLoaded', () => {
  new SearchManager();
});
