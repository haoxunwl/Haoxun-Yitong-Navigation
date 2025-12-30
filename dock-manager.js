class DockManager {
  constructor() {
    this.dockContainer = document.querySelector('.mac-dock');
    this.addBtn = document.querySelector('.add-dock-item');
    this.modal = document.querySelector('.add-site-modal');
    this.modalOverlay = document.querySelector('.modal-overlay');
    this.cancelBtn = document.querySelector('.cancel-btn');
    this.confirmBtn = document.querySelector('.confirm-btn');
    
    this.siteNameInput = document.getElementById('site-name');
    this.siteUrlInput = document.getElementById('site-url');
    
    // 文件上传相关元素
    this.siteIconUpload = document.getElementById('site-icon-upload');
    this.iconPreview = document.getElementById('icon-preview');
    this.clearIconBtn = document.getElementById('clear-icon-btn');
    
    // 右键菜单相关元素
    this.contextMenu = document.getElementById('contextMenu');
    this.deleteItem = document.querySelector('.delete-item');
    this.currentTargetIcon = null;
    
    this.dockStorageKey = 'haoai_dock_items';
    this.dockItems = [];
    
    this.init();
  }
  
  init() {
    this.bindEvents();
    this.loadDockItems();
    this.renderDockItems();
    this.initTrashDropEvents();
  }
  
  bindEvents() {
    // 添加按钮点击事件
    this.addBtn.addEventListener('click', () => {
      this.showAddModal();
    });
    
    // 取消按钮点击事件
    this.cancelBtn.addEventListener('click', () => {
      this.hideAddModal();
      this.clearForm();
    });
    
    // 确认按钮点击事件 - 只在不是添加到桌面时执行
    this.confirmBtn.addEventListener('click', () => {
      // 检查 DesktopIconsManager 是否存在并且正在添加到桌面
      if (typeof desktopIconsManager === 'undefined' || !desktopIconsManager.isAddingToDesktop) {
        this.addNewSite();
      }
    });
    
    // 遮罩层点击事件
    this.modalOverlay.addEventListener('click', () => {
      this.hideAddModal();
      this.clearForm();
    });
    
    // ESC键关闭弹窗
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.hideAddModal();
        this.clearForm();
        this.hideContextMenu();
      }
    });
    
    // 回车键提交表单
    this.siteUrlInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        this.addNewSite();
      }
    });
    
    // Dock栏容器的右键点击事件
    this.dockContainer.addEventListener('contextmenu', (e) => {
      const dockItem = e.target.closest('.dock-item');
      // 只对有data-id的图标（自定义添加的图标）显示右键菜单
      if (dockItem && dockItem.dataset.id && !dockItem.classList.contains('add-dock-item')) {
        e.preventDefault();
        this.currentTargetIcon = dockItem;
        this.showContextMenu(e.clientX, e.clientY);
      }
    });
    
    // 页面其他区域点击隐藏右键菜单
    document.addEventListener('click', (e) => {
      if (!this.contextMenu.contains(e.target)) {
        this.hideContextMenu();
      }
    });
    

  }
  
  showAddModal() {
    this.modal.style.display = 'block';
    this.modalOverlay.style.display = 'block';
    this.siteNameInput.focus();
  }
  
  hideAddModal() {
    this.modal.style.display = 'none';
    this.modalOverlay.style.display = 'none';
  }
  
  clearForm() {
    this.siteNameInput.value = '';
    this.siteUrlInput.value = '';
    
    // 清除图标预览
    const previewText = '<span class="preview-text">上传图标预览</span>';
    
    // 检查当前预览元素的内容，确保不重复设置相同的HTML
    if (this.iconPreview.innerHTML !== previewText) {
      this.iconPreview.innerHTML = previewText;
    }
    
    // 重置文件输入和清除按钮
    if (this.siteIconUpload.value) {
      this.siteIconUpload.value = '';
    }
    
    if (this.clearIconBtn.style.display !== 'none') {
      this.clearIconBtn.style.display = 'none';
    }
  }
  
  addNewSite() {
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
    
    // 获取上传的图片数据（从预览元素中）
    let uploadedIconData = null;
    const previewImage = this.iconPreview.querySelector('.preview-image');
    if (previewImage && previewImage.src) {
      uploadedIconData = previewImage.src;
    }
    
    // 创建新的Dock项
    const newItem = {
      id: Date.now(), // 使用时间戳作为唯一ID
      name: name,
      url: formattedUrl,
      icon: uploadedIconData || this.getDefaultIcon(formattedUrl),
      createdAt: new Date().toISOString()
    };
    
    // 添加到数组并保存
    this.dockItems.push(newItem);
    this.saveDockItems();
    
    // 重新渲染Dock栏
    this.renderDockItems();
    
    // 关闭弹窗并清空表单
    this.hideAddModal();
    this.clearForm();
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
  
  formatUrl(url) {
    // 确保URL包含协议
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      return 'https://' + url;
    }
    return url;
  }
  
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
  
  renderDockItems() {
    // 先移除现有的自定义图标（保留默认图标和添加按钮）
    const customItems = this.dockContainer.querySelectorAll('.dock-item:not(.add-dock-item)');
    customItems.forEach(item => {
      // 只移除带有data-id属性的自定义项
      if (item.dataset.id) {
        item.remove();
      }
    });
    
    // 渲染自定义图标
    this.dockItems.forEach(item => {
      const dockItem = this.createDockItem(item);
      // 在添加按钮之前插入
      this.dockContainer.insertBefore(dockItem, this.addBtn);
    });
    
    // 绑定Dock项的点击事件
    this.bindDockItemEvents();
  }
  
  createDockItem(item) {
    const dockItem = document.createElement('div');
    dockItem.className = 'dock-item';
    dockItem.dataset.id = item.id;
    dockItem.dataset.url = item.url;
    
    dockItem.innerHTML = `
      <div class="dock-tooltip">${item.name}</div>
      <img src="${item.icon}" alt="${item.name}图标" class="dock-icon">
    `;
    
    return dockItem;
  }
  
  bindDockItemEvents() {
    const dockItems = this.dockContainer.querySelectorAll('.dock-item[data-url]');
    
    dockItems.forEach(item => {
      // 移除现有的点击事件
      item.onclick = null;
      
      // 添加新的点击事件
      item.addEventListener('click', () => {
        const url = item.dataset.url;
        window.open(url, '_blank');
      });

      // 添加拖拽功能
      item.setAttribute('draggable', true);
      item.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', item.dataset.id);
        e.dataTransfer.effectAllowed = 'move';
        // 设置拖拽时的半透明效果
        item.style.opacity = '0.5';
      });
      
      item.addEventListener('dragend', () => {
        item.style.opacity = '1';
      });
    });
  }
  
  saveDockItems() {
    localStorage.setItem(this.dockStorageKey, JSON.stringify(this.dockItems));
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
        this.deleteDockItem(this.currentTargetIcon);
      }
    };
  }
  
  // 隐藏右键菜单
  hideContextMenu() {
    this.contextMenu.style.display = 'none';
    this.currentTargetIcon = null;
  }
  
  // 删除Dock栏图标
  deleteDockItem(dockItem) {
    const iconId = parseInt(dockItem.dataset.id);
    
    // 从数组中删除图标
    this.dockItems = this.dockItems.filter(item => item.id !== iconId);
    
    // 保存到本地存储
    this.saveDockItems();
    
    // 重新渲染Dock栏
    this.renderDockItems();
    
    // 隐藏右键菜单
    this.hideContextMenu();
  }
  
  loadDockItems() {
    const savedItems = localStorage.getItem(this.dockStorageKey);
    
    if (savedItems) {
      try {
        this.dockItems = JSON.parse(savedItems);
      } catch (error) {
        console.error('Failed to load dock items:', error);
        this.dockItems = [];
      }
    }
  }

  // 初始化垃圾桶的拖拽接收事件
  initTrashDropEvents() {
    const trashItem = document.querySelector('.trash-item');
    if (trashItem) {
      trashItem.addEventListener('dragover', this.handleDragOver.bind(this));
      trashItem.addEventListener('dragenter', this.handleDragEnter.bind(this));
      trashItem.addEventListener('dragleave', this.handleDragLeave.bind(this));
      trashItem.addEventListener('drop', this.handleDrop.bind(this));
    }
  }

  // 拖拽经过事件处理
  handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }

  // 拖拽进入事件处理
  handleDragEnter(e) {
    e.preventDefault();
    const trashItem = e.target.closest('.trash-item');
    if (trashItem) {
      trashItem.classList.add('drag-over');
    }
  }

  // 拖拽离开事件处理
  handleDragLeave(e) {
    e.target.closest('.trash-item')?.classList.remove('drag-over');
  }

  // 拖拽放置事件处理
  handleDrop(e) {
    e.preventDefault();
    
    // 移除拖拽悬停样式
    const trashItem = e.target.closest('.trash-item');
    if (trashItem) {
      trashItem.classList.remove('drag-over');
    }

    const iconId = parseInt(e.dataTransfer.getData('text/plain'));
    if (!iconId) return;

    // 尝试删除Dock图标
    this.deleteDockIconById(iconId);
    
    // 尝试删除桌面图标
    this.deleteDesktopIconById(iconId);
  }

  // 根据ID删除Dock图标
  deleteDockIconById(iconId) {
    const originalLength = this.dockItems.length;
    this.dockItems = this.dockItems.filter(item => item.id !== iconId);
    
    if (this.dockItems.length !== originalLength) {
      this.saveDockItems();
      this.renderDockItems();
      return true;
    }
    
    return false;
  }

  // 根据ID删除桌面图标
  deleteDesktopIconById(iconId) {
    const desktopStorageKey = 'haoai_desktop_icons';
    const savedIcons = localStorage.getItem(desktopStorageKey);
    
    if (savedIcons) {
      try {
        let desktopIcons = JSON.parse(savedIcons);
        const originalLength = desktopIcons.length;
        
        desktopIcons = desktopIcons.filter(icon => icon.id !== iconId);
        
        if (desktopIcons.length !== originalLength) {
          localStorage.setItem(desktopStorageKey, JSON.stringify(desktopIcons));
          this.removeDesktopIconFromDOM(iconId);
          return true;
        }
      } catch (error) {
        console.error('删除桌面图标失败:', error);
      }
    }
    
    return false;
  }

  // 从DOM中移除桌面图标
  removeDesktopIconFromDOM(iconId) {
    const iconItem = document.querySelector(`.icon-item[data-id="${iconId}"]`);
    if (iconItem) {
      iconItem.remove();
    }
  }
}

// 页面加载完成后初始化Dock管理器
document.addEventListener('DOMContentLoaded', () => {
  new DockManager();
});
