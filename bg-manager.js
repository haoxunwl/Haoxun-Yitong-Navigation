class BackgroundManager {
  constructor() {
    this.bgSettingsBtn = document.querySelector('.bg-settings-btn');
    this.bgSelectorPanel = document.querySelector('.bg-selector-panel');
    this.bgOverlay = document.querySelector('.bg-overlay');
    this.closePanelBtn = document.querySelector('.close-panel-btn');
    this.bgItems = document.querySelectorAll('.bg-item');
    this.bgContainer = document.querySelector('.bg-container');
    
    // 鼠标皮肤相关DOM元素
    this.mouseSkinItems = document.querySelectorAll('.mouse-skin-item');
    this.body = document.body;
    
    this.bgStorageKey = 'haoai_bg_settings';
    this.mouseSkinStorageKey = 'haoai_mouse_skin';
    this.currentBg = null;
    this.currentBgType = null;
    this.currentMouseSkin = null;
    
    this.init();
  }
  
  init() {
    this.bindEvents();
    // 确保背景容器在正确的层级
    this.bgContainer.style.zIndex = '-1';
    this.loadSavedBg();
    this.loadSavedMouseSkin();
  }
  
  bindEvents() {
    // 设置按钮点击事件
    this.bgSettingsBtn.addEventListener('click', () => {
      this.toggleBgSelector();
    });
    
    // 关闭面板按钮点击事件
    this.closePanelBtn.addEventListener('click', () => {
      this.hideBgSelector();
    });
    
    // 遮罩层点击事件
    this.bgOverlay.addEventListener('click', () => {
      this.hideBgSelector();
    });
    
    // 背景选择项点击事件
    this.bgItems.forEach(item => {
      item.addEventListener('click', (e) => {
        this.selectBg(e.currentTarget);
      });
    });
    
    // 鼠标皮肤选择项点击事件
    this.mouseSkinItems.forEach(item => {
      item.addEventListener('click', (e) => {
        this.selectMouseSkin(e.currentTarget);
      });
    });
    
    // ESC键关闭面板
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.bgSelectorPanel.classList.contains('show')) {
        this.hideBgSelector();
      }
    });
  }
  
  toggleBgSelector() {
    this.bgSelectorPanel.classList.toggle('show');
    this.bgOverlay.classList.toggle('show');
  }
  
  hideBgSelector() {
    this.bgSelectorPanel.classList.remove('show');
    this.bgOverlay.classList.remove('show');
  }
  
  selectBg(item) {
    // 移除所有选中状态
    this.bgItems.forEach(i => i.classList.remove('selected'));
    
    // 添加当前选中状态
    item.classList.add('selected');
    
    const bgPath = item.dataset.bg;
    const bgType = item.dataset.type;
    
    this.changeBg(bgPath, bgType);
    this.saveBgSettings(bgPath, bgType);
    
    // 300ms后关闭面板
    setTimeout(() => {
      this.hideBgSelector();
    }, 300);
  }
  
  changeBg(bgPath, bgType) {
    // 清除现有背景
    this.clearExistingBg();
    
    this.currentBg = bgPath;
    this.currentBgType = bgType;
    
    if (bgType === 'image') {
      // 设置静态背景图片
      this.bgContainer.style.background = `url("${bgPath}") center/cover no-repeat`;
      this.bgContainer.className = 'bg-container';
      this.bgContainer.style.zIndex = '-1';
    } else if (bgType === 'video') {
      // 设置视频背景
      this.setVideoBg(bgPath);
    }
  }
  
  clearExistingBg() {
    // 重置背景容器
    this.bgContainer.className = 'bg-container';
    this.bgContainer.style.background = '';
    
    // 移除视频背景
    const existingVideo = document.querySelector('.bg-video-container');
    if (existingVideo) {
      existingVideo.remove();
    }
  }
  
  setVideoBg(videoPath) {
    // 创建视频容器
    const videoContainer = document.createElement('div');
    videoContainer.className = 'bg-video-container';
    // 确保视频容器在最底层
    videoContainer.style.zIndex = '-1';
    
    // 创建视频元素
    const video = document.createElement('video');
    video.className = 'bg-video';
    video.src = videoPath;
    video.autoplay = true;
    video.loop = true;
    video.muted = true;
    video.playbackRate = 1;
    video.setAttribute('playsinline', '');
    
    // 添加视频到容器
    videoContainer.appendChild(video);
    
    // 将视频容器添加到页面
    document.body.appendChild(videoContainer);
    
    // 确保背景容器不会遮挡内容
    this.bgContainer.style.zIndex = '-1';
  }
  
  saveBgSettings(bgPath, bgType) {
    const settings = {
      bgPath: bgPath,
      bgType: bgType,
      timestamp: Date.now()
    };
    
    localStorage.setItem(this.bgStorageKey, JSON.stringify(settings));
  }
  
  loadSavedBg() {
    const savedSettings = localStorage.getItem(this.bgStorageKey);
    
    if (savedSettings) {
      try {
        const settings = JSON.parse(savedSettings);
        this.changeBg(settings.bgPath, settings.bgType);
        
        // 更新选择面板中的选中状态
        this.bgItems.forEach(item => {
          if (item.dataset.bg === settings.bgPath && item.dataset.type === settings.bgType) {
            item.classList.add('selected');
          }
        });
      } catch (error) {
        console.error('Failed to load saved background settings:', error);
        this.loadDefaultBg();
      }
    } else {
      this.loadDefaultBg();
    }
  }
  
  loadDefaultBg() {
    // 设置默认背景
    this.changeBg('images/beijing.jpg', 'image');
    
    // 更新选择面板中的选中状态
    this.bgItems.forEach(item => {
      if (item.dataset.bg === 'images/beijing.jpg' && item.dataset.type === 'image') {
        item.classList.add('selected');
      }
    });
  }
  
  // 鼠标皮肤相关方法
  selectMouseSkin(item) {
    console.log('selectMouseSkin called', item);
    // 移除所有鼠标皮肤选中状态
    this.mouseSkinItems.forEach(i => i.classList.remove('selected'));
    
    // 添加当前选中状态
    item.classList.add('selected');
    
    const skinType = item.dataset.skin;
    console.log('Selected skin type:', skinType);
    
    this.applyMouseSkin(skinType);
    this.saveMouseSkin(skinType);
  }
  
  applyMouseSkin(skinType) {
    console.log('applyMouseSkin called with skinType:', skinType);
    this.currentMouseSkin = skinType;
    
    if (skinType === 'custom') {
      console.log('Adding custom-mouse class to body');
      this.body.classList.add('custom-mouse');
      console.log('Body classes after add:', this.body.className);
    } else {
      console.log('Removing custom-mouse class from body');
      this.body.classList.remove('custom-mouse');
      console.log('Body classes after remove:', this.body.className);
    }
  }
  
  saveMouseSkin(skinType) {
    const settings = {
      skinType: skinType,
      timestamp: Date.now()
    };
    
    localStorage.setItem(this.mouseSkinStorageKey, JSON.stringify(settings));
  }
  
  loadSavedMouseSkin() {
    const savedSettings = localStorage.getItem(this.mouseSkinStorageKey);
    
    if (savedSettings) {
      try {
        const settings = JSON.parse(savedSettings);
        this.applyMouseSkin(settings.skinType);
        
        // 更新选择面板中的选中状态
        this.mouseSkinItems.forEach(item => {
          if (item.dataset.skin === settings.skinType) {
            item.classList.add('selected');
          }
        });
      } catch (error) {
        console.error('Failed to load saved mouse skin settings:', error);
        this.loadDefaultMouseSkin();
      }
    } else {
      this.loadDefaultMouseSkin();
    }
  }
  
  loadDefaultMouseSkin() {
    // 设置默认鼠标皮肤
    this.applyMouseSkin('default');
    
    // 更新选择面板中的选中状态
    this.mouseSkinItems.forEach(item => {
      if (item.dataset.skin === 'default') {
        item.classList.add('selected');
      }
    });
  }
}

// 页面加载完成后初始化背景管理器
document.addEventListener('DOMContentLoaded', () => {
  new BackgroundManager();
});