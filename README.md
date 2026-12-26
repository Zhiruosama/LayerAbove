<h1 align="center"><img src="docs/icon.svg" alt="" width="36" align="absmiddle"> LayerAbove</h1>

<p align="center">在 After Effects 里，一键给多个镜头加调整层。</p>

<p align="center">
  <a href="./panels/LayerAboveTools.jsx"><strong>获取 JSX 脚本</strong></a> &nbsp;·&nbsp;
  <a href="#快速开始">快速开始</a> &nbsp;·&nbsp;
  <a href="https://github.com/Zhiruosama/LayerAbove/issues">反馈问题</a>
</p>

![时间轴示意：选中三个错开的镜头，点击 Adjustment，在上方生成一条从第 1 秒到第 7 秒的调整层。](docs/adjustment.svg)

<p align="center">选中三个镜头，点击 <strong>Adjustment</strong>。从第 1 秒到第 7 秒，自动对齐两端。</p>

## 快速开始

1. 打开 [LayerAboveTools.jsx](./panels/LayerAboveTools.jsx)，点击右上角的 **Download raw file**。只需这一个文件。
2. 在 AE 中打开合成，选择 **文件 → 脚本 → 运行脚本文件…**，打开刚下载的 `.jsx`。
3. 选中几个图层，点击 **Adjustment**。试完按 `Ctrl + Z` 或 `⌘ + Z` 即可撤销。

<details>
<summary><strong>安装为可停靠面板</strong>（Windows / macOS）</summary>

把 `LayerAboveTools.jsx` 复制到 AE 安装目录下的 `ScriptUI Panels` 文件夹。请将下方的 `<版本>` 换成实际版本号。

**Windows**

```text
C:\Program Files\Adobe\Adobe After Effects <版本>\Support Files\Scripts\ScriptUI Panels\
```

**macOS**

```text
/Applications/Adobe After Effects <版本>/Scripts/ScriptUI Panels/
```

首次安装后重启 AE，从 **窗口 → LayerAboveTools.jsx** 打开，再拖到想停靠的位置。

</details>

## 四个按钮

新层会插在最上方的选中层之上。比如选中第 2、5、7 层，新层就放在原来第 1 层和第 2 层之间。

| 按钮 | 用法 |
| :--- | :--- |
| **Adjustment** | 新建一个调整层，从所选图层的最早入点延伸到最晚出点，覆盖中间的空隙。 |
| **Black Solid** | 新建与合成同尺寸的纯黑固态层，入点和出点对齐最上方的选中层。 |
| **Parent to Null** | 新建与最上方选中层等长的空对象，把所有选中层绑定到它，方便一起移动或缩放。 |
| **1-Frame Adj.** | 在播放头处创建一帧调整层，无需选中图层。想做闪白，可以给这一帧加曝光效果。 |

> **调色时注意**　选区决定调整层的位置和时长。[调整层上的效果](https://helpx.adobe.com/cn/after-effects/desktop/work-with-layers/create-layers/creating-layers.html)也会影响下方未选中的可见图层。

<details>
<summary><strong>面板缩写和标签颜色</strong></summary>

面板变窄时，四个按钮会缩写成 `Adj`、`Black`、`Null`、`1F` 等短标签。悬停可以查看完整用途，拉宽后会恢复全称。

两种调整层都读取 AE **首选项 → 标签** 中的默认调整层颜色。修改设置后，新建的调整层会跟着变化。

</details>
