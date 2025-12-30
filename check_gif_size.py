from PIL import Image
import os

# 获取GIF文件路径
gif_path = 'images/shubiao/Normal_1_post_Oc3hs1836.gif'

if os.path.exists(gif_path):
    with Image.open(gif_path) as img:
        width, height = img.size
        print(f'GIF尺寸: {width}x{height}像素')
        print(f'GIF文件大小: {os.path.getsize(gif_path)}字节')
        
        # 检查是否超过浏览器限制（通常是128x128像素）
        if width > 128 or height > 128:
            print('警告: GIF尺寸超过浏览器cursor属性的建议限制(128x128像素)')
        else:
            print('GIF尺寸符合浏览器cursor属性的建议限制')
else:
    print(f'文件不存在: {gif_path}')