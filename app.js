(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const isEnglish = document.documentElement.lang.startsWith('en');
  const hasEditorialRefresh = document.documentElement.dataset.visualRefresh === 'editorial';
  const revealSelector = '.section-heading,.method-film,.method-grid article,.metric-card,.chart-row,.ablation-row,.repair-card,.result-panel-head,.blueprint-copy,.case-explanation,.method-explanation,.paper-close';
  let revealObserver;
  function observeReveals(root = document) {
    if (!hasEditorialRefresh || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const nodes = [...(root.matches?.(revealSelector) ? [root] : []), ...root.querySelectorAll(revealSelector)]
      .filter(node => !node.hasAttribute('data-reveal'));
    if (!nodes.length) return;
    if (!revealObserver) {
      document.documentElement.classList.add('has-scroll-reveal');
      revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }), { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });
    }
    nodes.forEach(node => {
      const peers = [...node.parentElement.children].filter(peer => peer.matches(revealSelector));
      node.style.setProperty('--reveal-delay', `${Math.max(0, peers.indexOf(node) % 3) * 90}ms`);
      node.setAttribute('data-reveal', '');
      revealObserver.observe(node);
    });
  }
  window.observePageReveals = observeReveals;
  const uiText = isEnglish
    ? { originalSize: 'Original size', fitWindow: 'Fit to window', openNav: 'Open navigation', closeNav: 'Close navigation' }
    : { originalSize: '原图尺寸', fitWindow: '适应窗口', openNav: '打开导航', closeNav: '关闭导航' };

  // Paper Table 1. CD values use the paper's ×10³ convention.
  const datasets = {
    deepcad: {
      title: 'DeepCAD Test Dataset', metrics: { cd: '0.18', iou: '87.94', ir: '0.50' },
      rows: [
        { name: 'AutoReverse', train: 'DeepCAD', input: '10 Gray', mean: null, median: 1.75, iou: null, ir: 18.40 },
        { name: 'DINOv2→DeepCAD', train: 'DeepCAD', input: '1 RGB', mean: null, median: 1.26, iou: null, ir: 12.30 },
        { name: 'DINOv2→HNC-CAD', train: 'DeepCAD', input: '1 RGB', mean: null, median: 2.14, iou: null, ir: 11.40 },
        { name: 'CADCrafter', train: 'DeepCAD', input: '1 RGB + estimated D/N', mean: null, median: 0.49, iou: null, ir: 4.20 },
        { name: 'LRM→CAD-Recode', train: 'LRM pretrain + CAD-Recode', input: 'Multi-view → point cloud', mean: 3.36, median: 0.53, iou: 69.80, ir: 14.30 },
        { name: 'CAD-SIGNet', train: 'DeepCAD', input: 'Point Cloud', mean: 6.81, median: 0.29, iou: 77.30, ir: 5.00 },
        { name: 'GACO-CAD', train: 'CAD-Recode', input: '1 RGB + estimated D/N', mean: null, median: 0.33, iou: 75.44, ir: 1.57 },
        { name: 'Cadrille', train: 'DeepCAD', input: '4 RGB + Point Cloud', mean: 3.57, median: 0.25, iou: 78.20, ir: 0.50 },
        { name: 'NumCAD · DeepCAD', train: 'DeepCAD', input: '1 RGB', mean: 1.77, median: 0.22, iou: 82.54, ir: 0.78, numcad: true },
        { name: 'NumCAD · Combined', train: 'DeepCAD + CAD-Recode + F360', input: '1 RGB', mean: 1.16, median: 0.18, iou: 87.94, ir: 0.50, numcad: true, featured: true }
      ]
    },
    fusion: {
      title: 'Fusion360 Test Dataset', metrics: { cd: '0.30', iou: '70.33', ir: '9.90' },
      rows: [
        { name: 'LRM→CAD-Recode', train: 'LRM pretrain + CAD-Recode', input: 'Multi-view → point cloud', mean: 4.33, median: 0.62, iou: 62.50, ir: 18.70 },
        { name: 'CAD-SIGNet', train: 'DeepCAD', input: 'Point Cloud', mean: null, median: 0.70, iou: 58.40, ir: 9.30 },
        { name: 'Cadrille', train: 'DeepCAD', input: 'Point Cloud', mean: null, median: 0.66, iou: 63.70, ir: 0.60 },
        { name: 'GACO-CAD', train: 'CAD-Recode', input: '1 RGB + estimated D/N', mean: null, median: 0.51, iou: 65.87, ir: 3.30 },
        { name: 'NumCAD · Combined', train: 'DeepCAD + CAD-Recode + F360', input: '1 RGB', mean: 4.24, median: 0.30, iou: 70.33, ir: 9.90, numcad: true, featured: true }
      ]
    }
  };

  const resultDataZh = {
    comparison: { kicker: '图 3 · 重建对比', heading: '单图像 CAD 重建对比', description: 'Ground Truth、NumCAD 与多种方法的重建并排展示。重点观察空间连接、局部细节和轮廓完整性。', takeaway: '论文观察：NumCAD 更好地保持空间连接与细小几何尺寸。', image: 'assets/qualitative-comparison-theme.jpg', width: 6832, height: 2916, alt: '论文图3：NumCAD 与 Ground Truth、Cadrille、CAD-Recode、Text2CAD 的定性对比', caption: '论文图 3：单图像 CAD 重建的定性对比' },
    loss: { kicker: '图 4 · 数值损失', heading: '数值损失修复局部误差', description: '位置、偏移量与尺寸的数值预测更准确，减少条带宽度偏差、构件断裂与标签错位。', takeaway: '论文观察：NSA Loss 改善了位置、偏移和尺寸的预测。', image: 'assets/nsa-results-theme.jpg', imageVersion: 2, width: 3138, height: 2412, alt: '论文图4：有无数值结构感知损失时的三个 CAD 结果对比', caption: '论文图 4：Numeric Structure-Aware Loss 的效果' },
    blueprint: { kicker: '图 5 · 空间蓝图', heading: '粗空间规划，决定细节是否到位', description: '缺少 Numeric Blueprint 时，粗位置或范围误差会造成缺失的切口、截断的支柱与错位的开孔。', takeaway: '论文观察：共享的空间参照改善了跨步骤的参数协调。', image: 'assets/blueprint-results-theme.jpg', imageVersion: 2, width: 5912, height: 3930, alt: '论文图5：有无 Numeric Blueprint 时的三个 CAD 结果对比', caption: '论文图 5：Numeric Blueprint 对几何结构的影响' }
  };
  const resultDataEn = {
    comparison: { kicker: 'Figure 3 · Reconstruction comparison', heading: 'Single-image CAD reconstruction', description: 'Side-by-side reconstructions from the ground truth, NumCAD, and prior methods. Compare spatial connections, local details, and contour integrity.', takeaway: 'Paper finding: NumCAD better preserves spatial connections and small geometric dimensions.', image: 'assets/qualitative-comparison-theme.jpg', width: 6832, height: 2916, alt: 'Qualitative comparison of NumCAD with Ground Truth, Cadrille, CAD-Recode, and Text2CAD', caption: 'Figure 3: Qualitative comparison of single-image CAD reconstruction' },
    loss: { kicker: 'Figure 4 · Numeric loss', heading: 'Numeric loss corrects local geometry errors', description: 'More accurate predictions of positions, offsets, and dimensions reduce strip-width errors, disconnected parts, and misaligned labels.', takeaway: 'Paper finding: NSA Loss improves predictions of position, offset, and size.', image: 'assets/nsa-results-theme.jpg', imageVersion: 2, width: 3138, height: 2412, alt: 'Three CAD result comparisons with and without Numeric Structure-Aware Loss', caption: 'Figure 4: Effect of Numeric Structure-Aware Loss' },
    blueprint: { kicker: 'Figure 5 · Spatial blueprint', heading: 'Coarse spatial plans guide fine geometry', description: 'Without a Numeric Blueprint, errors in coarse position or extent can remove cutouts, truncate supports, or misalign holes.', takeaway: 'Paper finding: Shared spatial references improve parameter coordination across construction steps.', image: 'assets/blueprint-results-theme.jpg', imageVersion: 2, width: 5912, height: 3930, alt: 'Three CAD result comparisons with and without a Numeric Blueprint', caption: 'Figure 5: Effect of the Numeric Blueprint on geometric structure' }
  };
  const resultData = isEnglish ? resultDataEn : resultDataZh;

  let activeDataset = 'deepcad';
  let activeMetric = 'iou';

  function formatMetric(value, decimals = 2) { return value == null ? '—' : Number(value).toFixed(decimals); }

  function renderBenchmark() {
    const data = datasets[activeDataset];
    $('#dataset-title').textContent = data.title;
    $('#metric-cd').textContent = data.metrics.cd;
    $('#metric-iou').innerHTML = `${data.metrics.iou}<small>%</small>`;
    $('#metric-ir').innerHTML = `${data.metrics.ir}<small>%</small>`;
    $('#chart-title').textContent = isEnglish
      ? activeMetric === 'iou' ? 'Volumetric IoU comparison · higher is better' : 'Median Chamfer Distance · lower is better'
      : activeMetric === 'iou' ? '体积 IoU 对比 · 越高越好' : '中位 Chamfer Distance 对比 · 越低越好';
    $('#chart-context').textContent = isEnglish
      ? activeDataset === 'deepcad'
        ? "NumCAD's main result is trained jointly on DeepCAD, CAD-Recode, and Fusion360 and uses one RGB image as input. Training data and input conditions differ across comparison methods."
        : 'NumCAD is trained jointly on DeepCAD, CAD-Recode, and Fusion360 and uses one RGB image as input. Its Fusion360 IR is 9.90%, above that of some comparison methods.'
      : activeDataset === 'deepcad'
        ? 'NumCAD 主结果使用 DeepCAD + CAD-Recode + Fusion360 联合训练，输入仅为单张 RGB 图像。比较方法的训练集和输入不完全一致。'
        : 'NumCAD 使用 DeepCAD + CAD-Recode + Fusion360 联合训练，输入仅为单张 RGB 图像。Fusion360 上的 IR 为 9.90%，高于部分对比方法。';
    const rows = data.rows.filter(row => row[activeMetric] != null && (activeMetric === 'cd' ? row.median != null : true));
    const visibleRows = activeMetric === 'iou' ? rows : data.rows.filter(row => row.median != null);
    const max = Math.max(...visibleRows.map(row => activeMetric === 'iou' ? row.iou : row.median));
    $('#bar-chart').innerHTML = visibleRows.map(row => {
      const value = activeMetric === 'iou' ? row.iou : row.median;
      const width = Math.max(3, value / max * 100);
      const label = activeMetric === 'iou' ? `${formatMetric(value)}%` : formatMetric(value);
      return `<div class="chart-row ${row.numcad ? 'numcad' : ''} ${row.featured ? 'featured' : ''}"><span class="chart-row-label"><strong>${row.name}</strong><small>${row.input}</small></span><div class="chart-track"><div class="chart-fill" style="--value:${width.toFixed(1)}%"></div></div><span class="chart-value">${label}</span></div>`;
    }).join('');
    observeReveals($('#bar-chart'));
    $('#bar-chart').setAttribute('aria-label', `${data.title}${isEnglish ? ': ' : '：'}${activeMetric === 'iou' ? (isEnglish ? 'Volumetric IoU' : '体积 IoU') : (isEnglish ? 'Median Chamfer Distance' : '中位 Chamfer Distance')} ${isEnglish ? 'comparison' : '对比'}`);
    $$('.dataset-tab').forEach(button => {
      const active = button.dataset.dataset === activeDataset;
      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
    });
    $('#dataset-panel').setAttribute('aria-labelledby', activeDataset === 'deepcad' ? 'dataset-deepcad' : 'dataset-fusion');
    $$('.chart-mode').forEach(button => {
      const active = button.dataset.metric === activeMetric;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  if ($('#dataset-title')) {
    $$('.dataset-tab').forEach(button => button.addEventListener('click', () => { activeDataset = button.dataset.dataset; renderBenchmark(); }));
    $$('.chart-mode').forEach(button => button.addEventListener('click', () => { activeMetric = button.dataset.metric; renderBenchmark(); }));
    renderBenchmark();
  }
  observeReveals();

  $$('.result-tab').forEach(button => button.addEventListener('click', () => {
    const data = resultData[button.dataset.result];
    const isLossReel = button.dataset.result === 'loss';
    const isBlueprintReel = button.dataset.result === 'blueprint';
    const isFigure3Reel = button.dataset.result === 'comparison' && Boolean($('#figure3-reel')?.classList.contains('is-ready'));
    const blueprintReel = $('#blueprint-reel');
    const figure3Reel = $('#figure3-reel');
    $$('.result-tab').forEach(tab => {
      const active = tab === button;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    $('#result-panel').setAttribute('aria-labelledby', button.id);
    $('#result-kicker').textContent = data.kicker;
    $('#result-heading').textContent = data.heading;
    $('#result-description').textContent = data.description;
    $('#result-takeaway').textContent = data.takeaway;
    const cacheBust = url => data.imageVersion ? `${url}?v=${data.imageVersion}` : url;
    $('#result-image').src = cacheBust(data.image.replace(/\.jpg$/, '.webp'));
    const imageBase = data.image.replace(/\.jpg$/, '');
    $('#result-image').srcset = `${cacheBust(`${imageBase}-560.webp`)} 560w, ${cacheBust(`${imageBase}-1000.webp`)} 1000w, ${cacheBust(`${imageBase}.webp`)} 2000w`;
    $('#result-image').alt = data.alt;
    $('#result-image').width = data.width;
    $('#result-image').height = data.height;
    $('#loss-reel').hidden = !isLossReel;
    if (blueprintReel) blueprintReel.hidden = !isBlueprintReel;
    if (figure3Reel) figure3Reel.hidden = !isFigure3Reel;
    const useBlueprintReel = isBlueprintReel && Boolean(blueprintReel);
    $('#result-image-button').hidden = isLossReel || useBlueprintReel || isFigure3Reel;
    $('#result-expand').hidden = isLossReel || useBlueprintReel || isFigure3Reel;
    ['#result-expand', '#result-image-button'].forEach(selector => { $(selector).dataset.image = cacheBust(data.image); $(selector).dataset.caption = data.caption; });
  }));

  function enableTabKeyboard(selector) {
    $$(selector).forEach((button, index, buttons) => button.addEventListener('keydown', event => {
      let nextIndex = index;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = (index + 1) % buttons.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = (index - 1 + buttons.length) % buttons.length;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = buttons.length - 1;
      else return;
      event.preventDefault();
      buttons[nextIndex].focus();
      buttons[nextIndex].click();
    }));
  }
  enableTabKeyboard('.result-tab');
  enableTabKeyboard('.dataset-tab');

  const dialog = $('#image-dialog');
  $$('[data-image]').forEach(button => button.addEventListener('click', () => {
    $('#dialog-image').src = button.dataset.image;
    $('#dialog-image').alt = button.dataset.caption;
    $('#dialog-caption').textContent = button.dataset.caption;
    dialog.classList.remove('zoomed');
    $('#dialog-fit').textContent = uiText.originalSize;
    $('#dialog-fit').setAttribute('aria-pressed', 'false');
    dialog.showModal();
  }));
  $('#dialog-fit').addEventListener('click', () => {
    const zoomed = dialog.classList.toggle('zoomed');
    $('#dialog-fit').textContent = zoomed ? uiText.fitWindow : uiText.originalSize;
    $('#dialog-fit').setAttribute('aria-pressed', String(zoomed));
  });
  $('#dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { $('#dialog-image').src = ''; });

  const menuButton = $('.menu-toggle');
  const mobileNav = $('.mobile-nav');
  $('#repair-replay')?.addEventListener('click', () => {
    $$('.panel-repair .repair-visual .repair-state, .panel-repair .repair-marker, .panel-repair .repair-readout strong')
      .flatMap(node => node.getAnimations())
      .forEach(animation => {
        animation.cancel();
        animation.play();
      });
  });
  menuButton.addEventListener('click', () => {
    const open = mobileNav.hasAttribute('hidden');
    mobileNav.toggleAttribute('hidden', !open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? uiText.closeNav : uiText.openNav);
  });
  function closeMenu() {
    mobileNav.hidden = true;
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', uiText.openNav);
  }
  $$('.mobile-nav a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !mobileNav.hidden) { closeMenu(); menuButton.focus(); }
    if (event.key !== 'Tab' || mobileNav.hidden) return;
    const focusable = [menuButton, ...$$('a', mobileNav)];
    const first = focusable[0], last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  window.matchMedia('(min-width: 901px)').addEventListener('change', event => { if (event.matches) closeMenu(); });

})();
