# LayerAbove

面向 **Adobe After Effects** 的小工具：在**当前选中图层上方**快速创建**等长**的调整类图层或固态层，或在**时间指示器（CTI）**位置插入**单帧**调整层。脚本为 **ExtendScript（.jsx）**，带 **ScriptUI** 面板界面。

**仓库**：<https://github.com/Zhiruosama/LayerAbove>

---

## 目录

- [能做什么](#能做什么)
- [环境要求](#环境要求)
- [安装方式](#安装方式)
- [面板按钮](#面板按钮)
- [行为细则（建议通读）](#行为细则建议通读)
- [界面与交互说明](#界面与交互说明)
- [常见问题](#常见问题)
- [仓库结构](#仓库结构)
- [参与与许可](#参与与许可)

---

## 能做什么

| 能力 | 说明 |
|------|------|
| Adjustment | 在所选图层上方新建一个调整层，覆盖从最早入点到最晚出点的整个时段。 |
| Black Solid | 在最上方的选中图层之上新建黑色固态层，入点和出点与该层一致。 |
| Parent to Null | 新建一个空对象，作为所有选中图层的父层。 |
| 1-Frame Adj. | 在当前时间插入一帧调整层，使用 AE 的默认调整层标签颜色。 |

所有操作均包在 **撤销组（Undo Group）** 中，便于一次撤销。

---

## 环境要求

- **Adobe After Effects**（需支持脚本中的 `ScriptUI`、`CompItem`、`AVLayer.adjustmentLayer` 等 API）。
- 脚本未使用 CEP / Node，**无需**额外扩展运行时。

> **说明**：部分旧版 AE 的脚本接口中**没有** `LayerCollection.addAdjLayer`。本仓库实现改为：`addSolid` 全画面固态 + `adjustmentLayer = true`，与「调整图层」在合成中的用途等效。

---

## 安装方式

### 方式 A：作为可停靠面板（推荐）

1. 将仓库中的 **`panels/LayerAboveTools.jsx`** 复制到 AE 的 **ScriptUI Panels** 目录。
2. **完全退出** After Effects 后重新启动。
3. 菜单栏：**窗口（Window）** 下找到与脚本同名的面板（如 **LayerAboveTools**），勾选打开。

**Windows** 典型路径（版本号与安装盘符请按本机修改）：

```text
C:\Program Files\Adobe\Adobe After Effects 20xx\Support Files\Scripts\ScriptUI Panels\
```

**macOS** 典型路径：

```text
/Applications/Adobe After Effects 20xx/Scripts/ScriptUI Panels/
```

### 方式 B：临时运行（浮动窗口）

1. 菜单：**文件 > 脚本 > 运行脚本文件…**（File > Scripts > Run Script File…）
2. 选择 **`LayerAboveTools.jsx`**。

此时以**浮动面板**打开，不依赖 `ScriptUI Panels` 目录；适合试用或不想重启 AE 时快速验证。

---

## 面板按钮

面板顶部显示 **Layer Above Tools** 和 **Selected Layers or Current Time**。鼠标悬停在按钮上可查看简短的英文提示。

### 1. Adjustment（等长调整图层）

- **条件**：已打开一个**合成**；时间轴上**至少选中一个图层**。
- **结果**：在最上方的选中图层正上方新建**一个**调整层。单选时与该层等长。多选时从所有选中图层的最早入点延伸到最晚出点，中间的空隙也会覆盖。

### 2. Black Solid（黑色固态层）

- **条件**：同上，须选中图层。
- 在参考层上方新建与合成同尺寸的纯黑色固态层，时长与参考层对齐。

### 3. Parent to Null（绑定空对象）

选中一个或多个图层，在最上方的选中图层之上新建等长空对象，并将所有选中图层设为它的子层。

### 4. 1-Frame Adj.（单帧调整图层）

- **条件**：须打开合成。
- **可选**：若选中图层，新层会插在该层**上方**；**未选中**也可执行，仅在当前时间插入单帧层。
- **结果**：`inPoint = 当前时间`，`outPoint = 当前时间 + 一帧`。

---

## 行为细则（建议通读）

### 参考图层：多选时选谁？

时间轴上**多个图层被选中**时，脚本取「**堆叠上最靠上**」的那一个已选图层作为参考：

- 即：**图层索引最小**（在合成中越靠上）的已选层。
- 对于**等长调整图层**，参考层只决定插入位置，时间范围由所有选中图层共同决定。

### 调整图层在旧版 AE 上的实现

- 使用 **`comp.layers.addSolid`** 创建与合成同宽高的固态层，再设 **`layer.adjustmentLayer = true`**。
- 图层在「时间线」里可能显示为固态层图标，但**合成内效果**为调整层逻辑。

### 撤销

每次点击按钮会 `beginUndoGroup` / `endUndoGroup`，撤销名称与操作对应（如「上方创建调整图层」等）。

---

## 界面与交互说明

- **按钮高度**：随面板**垂直高度**在约 **42～88 px** 间变化；过小时有默认高度，保证可点。
- 四个按钮使用 AE 原生的字体和主题配色。
- **悬停提示**：各按钮带 `helpTip`，鼠标悬停可查看完整说明。
- **浮动窗口模式**：默认建议尺寸约 **300×320**，最小约 **260×240**（仅「运行脚本文件」打开的窗口；停靠面板由 AE 布局决定）。

> **技术说明**：根容器未使用自定义 `onDraw` 全屏铺底，以避免部分 Windows / AE 组合下子控件不绘制的问题；布局避免中间区域「零高度」导致整块空白。

---

## 常见问题

**Q：面板打开后一片空白？**  
A：请使用本仓库**当前版本**脚本；确保已执行 `layout.layout(true)` / `resize`（本脚本已包含）。若仍异常，可尝试「运行脚本文件」方式对比是否为面板宿主问题。

**Q：点调整图层相关按钮报错「addAdjLayer 未定义」？**  
A：请更新到本仓库版本；已改为 `addSolid` + `adjustmentLayer`。

**Q：提示先打开合成 / 先选中图层？**  
A：前三个按钮需要打开合成并选中图层。**1-Frame Adj.** 只需要打开合成，选中图层仅影响叠放顺序。

**Q：想改默认图层名 / 颜色？**  
A：等长和单帧调整图层都使用 AE「首选项 → 标签」中为调整图层设置的默认标签颜色，修改后对新建的调整图层生效。要更改图层名或固态层的填充色，可编辑 `panels/LayerAboveTools.jsx` 中 `createAdjustmentLayer`、`addSolid` 的参数。

---

## 仓库结构

```text
LayerAbove/
├── README.md                 # 本说明
├── .gitignore
├── panels/
│   └── LayerAboveTools.jsx   # 主脚本（面板 + 浮动窗共用）
├── lib/                      # 预留
├── scripts/                  # 预留
└── snippets/                 # 预留
```

---

## 参与与许可

- **问题与建议**：欢迎通过 [Issues](https://github.com/Zhiruosama/LayerAbove/issues) 反馈（附上 AE 版本、系统、复现步骤更佳）。
- **许可**：若仓库根目录未包含 `LICENSE` 文件，使用前请自行视需要补充许可证条款。

---

<div align="center">

**LayerAbove** · 少点重复操作，多点时间做画面

</div>
