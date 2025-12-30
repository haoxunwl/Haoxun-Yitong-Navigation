from PIL import Image
import os

# 输入和输出路径
input_path = 'images/shubiao/Normal_1_post_Oc3hs1836.gif'
output_path = 'images/shubiao/Normal_1_post_Oc3hs1836_resized.gif'

# 目标尺寸（正常鼠标大小）
target_size = (32, 32)

try:
    # 打开原始GIF
    with Image.open(input_path) as img:
        # 获取所有帧
        frames = []
        durations = []
        
        # 处理每一帧
        index = 0
        while True:
            try:
                # 保存当前帧的副本并调整大小
                frame = img.copy()
                frame = frame.resize(target_size, Image.LANCZOS)
                frames.append(frame)
                
                # 获取当前帧的持续时间
                if 'duration' in img.info:
                    durations.append(img.info['duration'])
                
                # 移动到下一帧
                index += 1
                img.seek(index)
            except EOFError:
                break
        
        # 保存调整大小后的GIF
        if frames:
            frames[0].save(output_path,
                          format='GIF',
                          append_images=frames[1:],
                          save_all=True,
                          duration=durations if durations else 100,
                          loop=0)
            
            print(f"GIF已成功调整大小！")
            print(f"原始尺寸: {img.size[0]}x{img.size[1]}像素")
            print(f"新尺寸: {target_size[0]}x{target_size[1]}像素")
            print(f"输出路径: {output_path}")
        else:
            print("未找到任何帧")
            
except Exception as e:
    print(f"调整GIF大小时出错: {e}")
    import traceback
    traceback.print_exc()