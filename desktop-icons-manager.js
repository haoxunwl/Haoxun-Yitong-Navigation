// 桌面图标管理类
class DesktopIconsManager {
  constructor() {
    this.desktopIconsContainer = document.querySelector('.desktop-icons');
    this.addBtn = document.querySelector('.add-dock-item'); // 复用Dock栏的添加按钮
    this.desktopAddBtn = document.querySelector('.add-desktop-item'); // 桌面图标添加按钮
    this.modal = document.querySelector('.add-site-modal');
    this.modalOverlay = document.querySelector('.modal-overlay');
    this.cancelBtn = document.querySelector('.cancel-btn');
    this.confirmBtn = document.querySelector('.confirm-btn');
    
    this.siteNameInput = document.getElementById('site-name');
    this.siteUrlInput = document.getElementById('site-url');
    
    // 文件上传相关元素
    this.siteIconUpload = document.getElementById('site-icon-upload');
    this.uploadBtn = document.getElementById('upload-btn');
    this.clearIconBtn = document.getElementById('clear-icon-btn');
    this.iconPreview = document.getElementById('icon-preview');
    this.uploadedIconData = null;
    
    // 右键菜单相关元素
    this.contextMenu = document.getElementById('contextMenu');
    this.deleteItem = document.querySelector('.delete-item');
    this.currentTargetIcon = null;
    
    this.iconsStorageKey = 'haoai_desktop_icons';
    this.desktopIcons = [];
    this.isAddingToDesktop = false;
    
    this.init();
  }
  
  init() {
    this.bindEvents();
    this.loadDesktopIcons();
    this.bindDefaultIconEvents();
    this.initDragEvents();
  }
  
  bindEvents() {
    // 桌面添加按钮点击事件
    this.desktopAddBtn.addEventListener('click', () => {
      this.showAddDesktopIconModal();
    });
    
    // 确认按钮点击事件（需要区分是添加到Dock还是桌面）
    this.confirmBtn.addEventListener('click', () => {
      if (this.isAddingToDesktop) {
        this.addNewDesktopIcon();
      }
    });
    
    // 取消按钮点击事件
    this.cancelBtn.addEventListener('click', () => {
      this.isAddingToDesktop = false;
      this.clearForm();
      this.hideAddModal();
    });
    
    // 遮罩层点击事件
    this.modalOverlay.addEventListener('click', () => {
      this.isAddingToDesktop = false;
      this.clearForm();
      this.hideAddModal();
    });
    
    // ESC键关闭弹窗
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (this.isAddingToDesktop) {
          this.isAddingToDesktop = false;
          this.clearForm();
          this.hideAddModal();
        }
        this.hideContextMenu();
      }
    });
    
    // 桌面图标容器的右键点击事件
    this.desktopIconsContainer.addEventListener('contextmenu', (e) => {
      const iconItem = e.target.closest('.icon-item');
      // 只对有data-id的图标（自定义添加的图标）显示右键菜单
      if (iconItem && iconItem.dataset.id) {
        e.preventDefault();
        this.currentTargetIcon = iconItem;
        this.showContextMenu(e.clientX, e.clientY);
      }
    });
    
    // 页面其他区域点击隐藏右键菜单
    document.addEventListener('click', (e) => {
      if (!this.contextMenu.contains(e.target)) {
        this.hideContextMenu();
      }
    });
    
    // 文件上传相关事件
    this.uploadBtn.addEventListener('click', () => {
      this.siteIconUpload.click();
    });
    
    this.siteIconUpload.addEventListener('change', (e) => {
      this.handleFileUpload(e);
    });
    
    this.clearIconBtn.addEventListener('click', () => {
      this.clearIconPreview();
    });

  }
  
  // 绑定默认图标的点击事件
  bindDefaultIconEvents() {
    const iconCards = this.desktopIconsContainer.querySelectorAll('.icon-item');
    
    iconCards.forEach(card => {
      // 检查是否已经有data-url属性
      if (card.dataset.url) {
        card.addEventListener('click', () => {
          window.open(card.dataset.url, '_blank');
        });
      }
    });
  }
  
  // 显示添加桌面图标弹窗
  showAddDesktopIconModal() {
    this.isAddingToDesktop = true;
    this.modal.querySelector('h3').textContent = '添加桌面快捷方式';
    this.siteNameInput.focus();
    this.modal.style.display = 'block';
    this.modalOverlay.style.display = 'block';
  }
  
  // 处理文件上传
  handleFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    // 检查文件类型
    if (!file.type.startsWith('image/')) {
      alert('请选择图片文件');
      return;
    }
    
    // 使用FileReader读取文件
    const reader = new FileReader();
    reader.onload = (event) => {
      this.uploadedIconData = event.target.result;
      this.updateIconPreview(event.target.result);
    };
    reader.readAsDataURL(file);
  }
  
  // 更新图标预览
  updateIconPreview(imageData) {
    this.iconPreview.innerHTML = `<img src="${imageData}" alt="图标预览" class="preview-image">`;
    this.clearIconBtn.style.display = 'inline-block';
  }
  
  // 清除图标预览
  clearIconPreview() {
    this.iconPreview.innerHTML = '<span class="preview-text">上传图标预览</span>';
    this.siteIconUpload.value = '';
    this.uploadedIconData = null;
    this.clearIconBtn.style.display = 'none';
  }
  
  // 添加新的桌面图标
  addNewDesktopIcon() {
    const name = this.siteNameInput.value.trim();
    const url = this.siteUrlInput.value.trim();
    
    // 表单验证
    if (!name || !url) {
      alert('请输入网站名称和地址');
      return;
    }
    
    // 验证URL格式
    if (!this.isValidUrl(url)) {
      alert('请输入有效的网站地址（例如：https://www.example.com）');
      return;
    }
    
    // 确保URL格式正确
    const formattedUrl = this.formatUrl(url);
    
    // 创建新的桌面图标
    const newIcon = {
      id: Date.now(), // 使用时间戳作为唯一ID
      name: name,
      url: formattedUrl,
      icon: this.uploadedIconData || this.getDefaultIcon(formattedUrl),
      createdAt: new Date().toISOString()
    };
    
    // 添加到数组并保存
    this.desktopIcons.push(newIcon);
    this.saveDesktopIcons();
    
    // 渲染新图标
    this.renderDesktopIcon(newIcon);
    
    // 关闭弹窗并清空表单
    this.hideAddModal();
    this.clearForm();
    this.isAddingToDesktop = false;
  }
  
  // 验证URL格式
  isValidUrl(url) {
    try {
      new URL(url.startsWith('http://') || url.startsWith('https://') ? url : 'https://' + url);
      return true;
    } catch (error) {
      return false;
    }
  }
  
  // 格式化URL
  formatUrl(url) {
    // 确保URL包含协议
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      return 'https://' + url;
    }
    return url;
  }
  
  // 获取默认图标
  getDefaultIcon(url) {
    // 使用Google的Favicon服务获取默认图标
    try {
      const domain = new URL(url).hostname;
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
    } catch (error) {
      // 如果URL解析失败，返回默认图标
      return 'images/icons/未知网站.png';
    }
  }
  
  // 渲染桌面图标
  renderDesktopIcon(iconData) {
    const iconItem = document.createElement('div');
    iconItem.className = 'icon-item';
    iconItem.dataset.id = iconData.id;
    iconItem.dataset.url = iconData.url;
    
    iconItem.innerHTML = `
      <div class="icon-card app">
        <img src="${iconData.icon}" alt="${iconData.name}图标" class="app-icon">
        <p class="app-name">${iconData.name}</p>
        <p class="app-desc">${iconData.url}</p>
      </div>
      <p class="icon-name">${iconData.name}</p>
    `;
    
    // 添加点击事件
    iconItem.addEventListener('click', () => {
      window.open(iconData.url, '_blank');
    });

    // 添加拖拽事件
    iconItem.setAttribute('draggable', true);
    iconItem.addEventListener('dragstart', this.handleDragStart.bind(this));
    
    // 添加到桌面图标容器
    this.desktopIconsContainer.appendChild(iconItem);
    
    // 添加动画效果
    const card = iconItem.querySelector('.icon-card');
    card.style.opacity = '0';
    card.style.animation = 'fadeInUp 0.6s ease forwards';
  }
  
  // 隐藏弹窗
  hideAddModal() {
    this.modal.style.display = 'none';
    this.modalOverlay.style.display = 'none';
  }
  
  // 清空表单
  clearForm() {
    this.siteNameInput.value = '';
    this.siteUrlInput.value = '';
    this.clearIconPreview();
    
    // 重置模态框标题为默认值
    if (this.modal) {
      const modalTitle = this.modal.querySelector('h3');
      if (modalTitle) {
        modalTitle.textContent = '添加网站快捷方式';
      }
    }
  }
  
  // 保存桌面图标到本地存储
  saveDesktopIcons() {
    localStorage.setItem(this.iconsStorageKey, JSON.stringify(this.desktopIcons));
  }
  
  // 显示右键菜单
  showContextMenu(x, y) {
    // 显示删除选项
    const deleteItem = this.contextMenu.querySelector('.delete-item');
    deleteItem.style.display = 'block';
    
    this.contextMenu.style.left = `${x}px`;
    this.contextMenu.style.top = `${y}px`;
    this.contextMenu.style.display = 'block';
    
    // 添加删除事件监听器（确保只在当前菜单显示时监听）
    this.deleteItem.onclick = () => {
      if (this.currentTargetIcon) {
        this.deleteDesktopIcon(this.currentTargetIcon);
      }
    };
  }
  
  // 隐藏右键菜单
  hideContextMenu() {
    this.contextMenu.style.display = 'none';
    this.currentTargetIcon = null;
  }
  
  // 删除桌面图标
  deleteDesktopIcon(iconItem) {
    const iconId = parseInt(iconItem.dataset.id);
    
    // 从数组中删除图标
    this.desktopIcons = this.desktopIcons.filter(icon => icon.id !== iconId);
    
    // 保存到本地存储
    this.saveDesktopIcons();
    
    // 从DOM中移除图标
    iconItem.remove();
    
    // 隐藏右键菜单
    this.hideContextMenu();
  }
  
  // 从本地存储加载桌面图标
  loadDesktopIcons() {
    const savedIcons = localStorage.getItem(this.iconsStorageKey);
    
    if (savedIcons) {
      try {
        this.desktopIcons = JSON.parse(savedIcons);
        // 渲染所有保存的图标
        this.desktopIcons.forEach(icon => {
          this.renderDesktopIcon(icon);
        });
      } catch (error) {
        console.error('加载桌面图标失败:', error);
        this.desktopIcons = [];
      }
    }
  }

  // 初始化拖拽事件
  initDragEvents() {
    this.bindDragEventsToIcons();
  }

  // 绑定拖拽事件到图标
  bindDragEventsToIcons() {
    document.querySelectorAll('.icon-item[data-id]').forEach(item => {
      item.setAttribute('draggable', true);
      item.addEventListener('dragstart', this.handleDragStart.bind(this));
    });
  }

  // 拖拽开始事件处理
  handleDragStart(e) {
    const iconItem = e.target.closest('.icon-item');
    if (iconItem && iconItem.dataset.id) {
      e.dataTransfer.setData('text/plain', iconItem.dataset.id);
      e.dataTransfer.effectAllowed = 'move';
      // 设置拖拽时的半透明效果
      iconItem.style.opacity = '0.5';
    }
  }

  // 拖拽结束事件处理
  handleDragEnd(e) {
    const iconItem = e.target.closest('.icon-item');
    if (iconItem) {
      iconItem.style.opacity = '1';
    }
  }
}

// 页面加载完成后初始化桌面图标管理器
document.addEventListener('DOMContentLoaded', () => {
  window.desktopIconsManager = new DesktopIconsManager();
});
