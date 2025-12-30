// 全局右键菜单管理器
class ContextMenuManager {
  constructor() {
    this.contextMenu = document.getElementById('contextMenu');
    this.deleteItem = document.querySelector('.delete-item');
    this.currentTarget = null;
    
    this.init();
  }
  
  init() {
    this.bindEvents();
  }
  
  bindEvents() {
    // 监听整个页面的右键菜单事件
    document.addEventListener('contextmenu', (e) => {
      // 检查是否点击了桌面图标或Dock图标
      const desktopIcon = e.target.closest('.icon-item');
      const dockItem = e.target.closest('.dock-item');
      
      // 阻止默认浏览器右键菜单
      e.preventDefault();
      
      if (desktopIcon || dockItem) {
        // 如果点击了图标，不显示全局菜单（由各自的管理器处理）
        return;
      }
      
      // 点击空白区域时隐藏删除选项
      const deleteItem = this.contextMenu.querySelector('.delete-item');
      deleteItem.style.display = 'none';
      
      // 显示全局自定义菜单
      this.showContextMenu(e.clientX, e.clientY);
    });
    
    // 点击页面其他区域隐藏右键菜单
    document.addEventListener('click', (e) => {
      if (!this.contextMenu.contains(e.target)) {
        this.hideContextMenu();
      }
    });
    
    // ESC键关闭右键菜单
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.hideContextMenu();
      }
    });
    
    // 绑定菜单项点击事件
    this.bindMenuItemEvents();
  }
  
  bindMenuItemEvents() {
    const menuItems = this.contextMenu.querySelectorAll('.context-menu-item');
    
    menuItems.forEach(item => {
      item.addEventListener('click', () => {
        if (item.textContent === '刷新') {
          location.reload();
        } else if (item.textContent === '添加快捷方式') {
          // 触发添加桌面图标按钮的点击事件
          const addDesktopBtn = document.querySelector('.add-desktop-item');
          if (addDesktopBtn) {
            addDesktopBtn.click();
          }
        }
        
        this.hideContextMenu();
      });
    });
  }
  
  showContextMenu(x, y) {
    // 调整菜单位置，确保不会超出屏幕
    const menuWidth = this.contextMenu.offsetWidth;
    const menuHeight = this.contextMenu.offsetHeight;
    
    const adjustedX = x + menuWidth > window.innerWidth ? window.innerWidth - menuWidth - 10 : x;
    const adjustedY = y + menuHeight > window.innerHeight ? window.innerHeight - menuHeight - 10 : y;
    
    this.contextMenu.style.left = `${adjustedX}px`;
    this.contextMenu.style.top = `${adjustedY}px`;
    this.contextMenu.style.display = 'block';
  }
  
  hideContextMenu() {
    this.contextMenu.style.display = 'none';
    this.currentTarget = null;
  }
}

// 页面加载完成后初始化右键菜单管理器
document.addEventListener('DOMContentLoaded', () => {
  new ContextMenuManager();
});
