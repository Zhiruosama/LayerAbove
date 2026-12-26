/**
 * LayerAboveTools - 在选中图层上方创建等长对齐的调整层/固态层/空对象（可选绑定父子），或在游标处创建单帧调整层。
 * 使用：复制到 AE 的 ScriptUI Panels 目录后重启 AE，或通过「文件 > 脚本 > 运行脚本文件」运行。
 */
(function layerAboveTools(thisObj) {
  function getActiveComp() {
    var ai = app.project.activeItem;
    if (!ai || !(ai instanceof CompItem)) return null;
    return ai;
  }

  /** 取当前合成中「最靠上」的已选图层（索引最小），无则 null */
  function getTopmostSelectedLayer(comp) {
    var best = null;
    var bestIndex = 999999;
    var i;
    for (i = 1; i <= comp.numLayers; i++) {
      var lyr = comp.layer(i);
      if (lyr.selected) {
        if (i < bestIndex) {
          bestIndex = i;
          best = lyr;
        }
      }
    }
    return best;
  }

  /** 当前合成中所有已选图层，顺序为时间轴由上到下（索引递增） */
  function getSelectedLayersOrdered(comp) {
    var arr = [];
    var i;
    for (i = 1; i <= comp.numLayers; i++) {
      var lyr = comp.layer(i);
      if (lyr.selected) arr.push(lyr);
    }
    return arr;
  }

  function alignTimeAndMoveAbove(comp, newLayer, refLayer) {
    newLayer.inPoint = refLayer.inPoint;
    newLayer.outPoint = refLayer.outPoint;
    newLayer.moveBefore(refLayer);
  }

  /** 旧版 AE 无 layers.addAdjLayer，用全尺寸固态层 + adjustmentLayer 等效 */
  function createAdjustmentLayer(comp, duration, name) {
    if (duration <= 0) duration = comp.frameDuration;
    var lyr = comp.layers.addSolid(
      [1, 1, 1],
      name || "调整图层",
      comp.width,
      comp.height,
      comp.pixelAspect,
      duration
    );
    lyr.adjustmentLayer = true;
    // addSolid 会沿用固态层标签，转为调整层后按 AE 的当前偏好设置标签。
    try {
      var section = "Label Preference Indices Section 5";
      var key = "Adjustment Label Index 2";
      var prefType = PREFType.PREF_Type_MACHINE_INDEPENDENT;
      if (app.preferences.havePref(section, key, prefType)) {
        var label = app.preferences.getPrefAsLong(section, key, prefType);
        if (label >= 0 && label <= 16) lyr.label = label;
      }
    } catch (eLabel) {
      // 无法读取偏好时保留原标签，继续创建调整层。
    }
    return lyr;
  }

  function onAddAdjustmentAbove() {
    var comp = getActiveComp();
    if (!comp) {
      alert("请先打开一个合成。");
      return;
    }
    var layers = getSelectedLayersOrdered(comp);
    if (layers.length === 0) {
      alert("请选中至少一个图层。");
      return;
    }
    app.beginUndoGroup("上方创建调整图层");
    try {
      var start = layers[0].inPoint;
      var end = layers[0].outPoint;
      var i;
      for (i = 1; i < layers.length; i++) {
        start = Math.min(start, layers[i].inPoint);
        end = Math.max(end, layers[i].outPoint);
      }
      var adj = createAdjustmentLayer(comp, end - start, "调整图层");
      adj.inPoint = start;
      adj.outPoint = end;
      adj.moveBefore(layers[0]);
    } catch (e) {
      alert("错误: " + e.toString());
    } finally {
      app.endUndoGroup();
    }
  }

  function onAddSolidAbove() {
    var comp = getActiveComp();
    if (!comp) {
      alert("请先打开一个合成。");
      return;
    }
    var ref = getTopmostSelectedLayer(comp);
    if (!ref) {
      alert("请选中一个图层。");
      return;
    }
    app.beginUndoGroup("上方创建固态层");
    try {
      var dur = ref.outPoint - ref.inPoint;
      if (dur <= 0) dur = comp.frameDuration;
      var solid = comp.layers.addSolid(
        [0, 0, 0],
        "黑色固态层",
        comp.width,
        comp.height,
        comp.pixelAspect,
        dur
      );
      alignTimeAndMoveAbove(comp, solid, ref);
    } catch (e) {
      alert("错误: " + e.toString());
    } finally {
      app.endUndoGroup();
    }
  }

  /** 在最上层已选图层上方新建空对象，并把当前所有已选图层挂为其子层 */
  function onAddNullAboveAndParent() {
    var comp = getActiveComp();
    if (!comp) {
      alert("请先打开一个合成。");
      return;
    }
    var layers = getSelectedLayersOrdered(comp);
    if (layers.length === 0) {
      alert("请选中至少一个图层。");
      return;
    }
    var ref = getTopmostSelectedLayer(comp);
    app.beginUndoGroup("上方空对象并绑定父子");
    try {
      var dur = ref.outPoint - ref.inPoint;
      if (dur <= 0) dur = comp.frameDuration;
      var nl = comp.layers.addNull(dur);
      alignTimeAndMoveAbove(comp, nl, ref);
      var j;
      for (j = 0; j < layers.length; j++) {
        var lyr = layers[j];
        if (lyr === nl) continue;
        try {
          lyr.parent = nl;
        } catch (eP) {}
      }
    } catch (e) {
      alert("错误: " + e.toString());
    } finally {
      app.endUndoGroup();
    }
  }

  function onAddSingleFrameAdjAtCTI() {
    var comp = getActiveComp();
    if (!comp) {
      alert("请先打开一个合成。");
      return;
    }
    var ref = getTopmostSelectedLayer(comp);
    app.beginUndoGroup("游标处单帧调整图层");
    try {
      var fd = comp.frameDuration;
      var t = comp.time;
      var adj = createAdjustmentLayer(comp, fd, "单帧调整");
      adj.inPoint = t;
      adj.outPoint = t + fd;
      if (ref) {
        adj.moveBefore(ref);
      }
    } catch (e) {
      alert("错误: " + e.toString());
    } finally {
      app.endUndoGroup();
    }
  }

  function buildUI(root) {
    var isPanel = root instanceof Panel;
    var panelTitle = "Layer Above Tools";
    var w = isPanel ? root : new Window("palette", panelTitle, undefined, { resizeable: true });
    var title = w.add("statictext", undefined, panelTitle);
    title.justify = "center";
    title.helpTip = panelTitle;
    try {
      title.graphics.font = ScriptUI.newFont(
        "dialog",
        17,
        ScriptUI.FontStyle.BOLD
      );
    } catch (eTf) {}

    // 按当前字体预先测量各档文字，缩放时选用能完整显示的最长一项。
    function responsiveLabel(control, labels) {
      var widths = [];
      for (var i = 0; i < labels.length; i++) {
        var width = 0;
        try {
          width = control.graphics.measureString(labels[i]).width;
        } catch (eMeasure) {}
        widths.push(width || labels[i].length * 9);
      }
      return function (available) {
        var j = 0;
        while (j < labels.length - 1 && widths[j] > available) j++;
        if (control.text !== labels[j]) control.text = labels[j];
      };
    }

    var fitTitle = responsiveLabel(title, [panelTitle, "Layer Above", "LA"]);
    var buttons = [];

    function addButton(labels, tip, action) {
      var button = w.add("button", undefined, labels[0]);
      button.minimumSize = [0, 0];
      button.helpTip = tip;
      button.onClick = action;
      buttons.push({ control: button, fit: responsiveLabel(button, labels) });
    }

    addButton(["Adjustment", "Adj", "A"],
      "Add one adjustment layer spanning the selection.", onAddAdjustmentAbove);
    addButton(["Black Solid", "Black", "Blk", "B"],
      "Match a black solid to the top selected layer.", onAddSolidAbove);
    addButton(["Parent to Null", "Null", "N"],
      "Parent selected layers to a new null.", onAddNullAboveAndParent);
    addButton(["1-Frame Adj.", "1 Frame", "1F", "1"],
      "Add a one-frame adjustment layer at the playhead.", onAddSingleFrameAdjAtCTI);

    function syncLayout() {
      var cw = w.size && w.size.width > 0 ? w.size.width : 300;
      var ch = w.size && w.size.height > 0 ? w.size.height : 360;
      var side = Math.min(18, Math.floor(cw / 14));
      var pad = ch >= 280 ? 16 : ch >= 190 ? 8 : 4;
      var gap = ch >= 280 ? 10 : ch >= 190 ? 6 : 3;
      var top = pad;
      var width = cw - side * 2;

      var showTitle = ch >= 170;
      title.visible = showTitle;
      if (showTitle) {
        fitTitle(width - 6);
        var titleH = title.preferredSize && title.preferredSize.height > 0
          ? title.preferredSize.height : 18;
        title.bounds = [side, top, cw - side, top + titleH];
        top += titleH + (ch >= 280 ? 14 : gap);
      }

      // 保持原生按钮的紧凑高度，面板变高时把余量留在底部。
      var available = ch - top - pad - gap * (buttons.length - 1);
      var btnH = Math.max(1, Math.min(40, Math.floor(available / buttons.length)));
      for (var i = 0; i < buttons.length; i++) {
        buttons[i].fit(width - 24);
        buttons[i].control.bounds = [side, top, cw - side, top + btnH];
        top += btnH + gap;
      }
    }

    if (!isPanel) {
      w.minimumSize = [56, 120];
      w.size = [300, 360];
    }
    w.layout = { layout: syncLayout, resize: syncLayout };
    w.onResizing = w.onResize = syncLayout;
    w.layout.layout(true);

    return w;
  }

  var ui = buildUI(thisObj);
  if (ui instanceof Window) {
    ui.center();
    ui.show();
  }
})(this);
