# Cadenza · Interactive Piano Atelier (Windows Desktop App)

Cadenza 是一款面向钢琴初学者与进阶练习者的**独立 Windows 桌面端钢琴学习、乐谱美学排版与刻意练习工作室**。

## 桌面 App 特性

- **无边框沉浸式原生窗口**：定制顶栏无缝融合窗口拖拽、最小化 / 最大化 / 关闭与 `F11` 全屏演出模式，自动同步 5 套美学预设主题色。
- **原创艺术应用图标**：多分辨率透明圆角矩形钢琴高音谱号图标（`build/icon.ico`）。
- **原生文件读写与快捷键**：支持 `Ctrl+O` 唤起 Windows 原生对话框导入 `.mid / .musicxml / .xml / .abc / .json` 乐谱，支持直接将乐谱拖入窗口或导出保存高清 SVG 矢量乐谱与 JSON；内置单实例防重复启动。
- **Web MIDI 原生直连**：已自动授权 Electron MIDI 权限，插上 USB / 蓝牙电钢即可零配置跟弹。

## 核心功能一览

1. **乐谱收集、导入与 5 套美学预设排版**（维也纳羊皮纸 / 月光夜曲 / 森屿手札 / 樱岚印象 / 包豪斯极简）
   - 内置 10 首经典双手曲目与哈农练指法，支持唱名、简谱、音名与指法（1–5）标注及高清 SVG 导出/打印。
2. **灵动模拟钢琴与 60fps 瀑布流粒子舞台**
   - 100% 离线 Web Audio 物理建模钢琴引擎（音乐会三角 / 毛毡立式 / 星夜电钢），支持 37/61/88 键、鼠标滑动刮奏、电脑键盘（`Z-M` / `Q-P` + `Space` 延音踏板 + `[` `]` 八度切换）与 MIDI 键盘。
3. **学院派弹琴技巧配套工具**
   - 跟随等待模式（Wait Mode）、A–B 段落循环与慢练阶梯自动提速（Tempo Pyramid）、双手分离与伴奏合练、可视化摆锤细分节拍器、视奏闪电训练、12 调音阶/琶音/和弦指法图谱、图文并茂的 6 大钢琴大师心法馆与 45 分钟科学练琴手账。

## 启动与打包方式

### 直接运行已打包的 Windows 桌面 App
- **绿色免安装快速启动**：双击 `D:\Cadenza\release\win-unpacked\Cadenza.exe`（或双击项目根目录下的 `start-cadenza.bat`）。
- **单文件便携版**：双击 `D:\Cadenza\release\Cadenza-1.0.0-Portable.exe`，可复制到任意电脑直接运行。
- **标准 Windows 安装包**：双击 `D:\Cadenza\release\Cadenza-Setup-1.0.0.exe`，可安装至系统并自动创建桌面图标与开始菜单快捷方式。

### 开发与重新打包命令
```powershell
cd D:\Cadenza
npm run app:dev     # 热更新启动桌面 App 开发模式
npm run app:build   # 重新编译并打包 Windows .exe 与安装程序
```
