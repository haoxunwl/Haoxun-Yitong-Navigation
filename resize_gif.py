from PIL import Image
import os
import shutil

# 输入和输出路径
input_gif_path = 'images/shubiao/Normal_1_post_Oc3hs1836.gif'
output_gif_path = 'images/shubiao/Normal_1_post_Oc3hs1836_resized.gif'

# 备份原始文件
backup_path = input_gif_path + '.backup'
if not os.path.exists(backup_path):
    shutil.copy2(input_gif_path, backup_path)
    print(f'已备份原始文件到: {backup_path}')

# 打开原始GIF
with Image.open(input_gif_path) as img:
    # 获取原始尺寸
    width, height = img.size
    print(f'原始尺寸: {width}x{height}像素')
    
    # 计算缩小比例，保持宽高比，最大尺寸为128像素
    max_size = 128
    if width > max_size or height > max_size:
        # 计算缩放比例
        scale = min(max_size/width, max_size/height)
        new_width = int(width * scale)
        new_height = int(height * scale)
        
        print(f'缩小到: {new_width}x{new_height}像素')
        
        # 处理GIF的每一帧
        frames = []
        durations = []
        
        try:
            while True:
                # 调整当前帧的大小
                frame = img.copy()
                frame = frame.resize((new_width, new_height), Image.LANCZOS)
                frames.append(frame)
                
                # 获取当前帧的持续时间
                durations.append(img.info.get('duration', 100))
                
                # 移动到下一帧
                img.seek(img.tell() + 1)
        except EOFError:
            pass
        
        # 保存缩小后的GIF
        if frames:
            frames[0].save(
                output_gif_path,
                save_all=True,
                append_images=frames[1:],
                duration=durations,
                loop=0,
                disposal=2  # 使用透明背景
            )
            print(f'已保存缩小后的GIF到: {output_gif_path}')
            
            # 检查新文件大小
            new_size = os.path.getsize(output_gif_path)
            print(f'缩小后的文件大小: {new_size}字节')
            
            # 替换原始文件
            os.remove(input_gif_path)
            os.rename(output_gif_path, input_gif_path)
            print(f'已替换原始文件')
        else:
            print('处理失败: 无法读取GIF帧')
    else:
        print('GIF尺寸已符合要求，无需缩小')