/** Responsive layout + mobile helpers */
export function getLayout(scene) {
  const w = scene.scale.width;
  const h = scene.scale.height;
  const portrait = h > w * 1.05;
  const mobile = w < 900 || h < 500 || portrait;
  const tiny = w < 400 || h < 650;

  return {
    w,
    h,
    portrait,
    mobile,
    tiny,
    cx: w / 2,
    cy: h / 2,
    pad: mobile ? 12 : 24,
    fs(desktop, mobileScale = 0.82) {
      const base = mobile ? desktop * mobileScale : desktop;
      return `${Math.round(Math.max(10, base * Math.min(w / 1280, h / 720, 1.15)))}px`;
    },
  };
}

export function onResize(scene, data = {}) {
  scene.scale.off('resize');
  scene.scale.on('resize', () => {
    scene.time.delayedCall(100, () => scene.scene.restart(data));
  });
}

export function particleFreq(layout, desktop, mobile) {
  return layout.mobile ? mobile : desktop;
}

export function vibrate(ms = 12) {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* ignore */
  }
}

function numpadHeight(cell) {
  const gap = Math.max(3, cell * 0.08);
  let btn = cell * 0.82;
  btn = Math.min(btn, (cell * 9 - 9 * gap) / 10);
  return Math.max(32, btn) + 22;
}

export function computeSudokuLayout(scene) {
  const L = getLayout(scene);

  if (L.portrait) {
    const headerH = 52;
    const footerH = 128;
    const midH = L.h - headerH - footerH;
    const maxW = L.w - L.pad * 2 - 12;

    const cellByW = Math.floor(maxW / 9);
    const cellByH = Math.floor(midH / 10.2);
    const cell = Math.max(28, Math.min(cellByW, cellByH));

    const boardSize = cell * 9;
    const npH = numpadHeight(cell);
    const totalH = boardSize + npH;
    const startY = headerH + Math.max(8, (midH - totalH) / 2);

    return {
      cell,
      boardX: (L.w - boardSize) / 2,
      boardY: startY,
      portrait: true,
    };
  }

  const panelW = L.mobile ? 200 : 280;
  const areaLeft = panelW + L.pad * 2;
  const areaW = L.w - areaLeft - L.pad;
  const areaH = L.h - L.pad * 2;

  const cell = Math.max(32, Math.min(52, Math.floor(Math.min(areaW / 9, areaH / 10.5))));
  const boardSize = cell * 9;
  const npH = numpadHeight(cell);
  const totalH = boardSize + npH;

  return {
    cell,
    boardX: areaLeft + (areaW - boardSize) / 2,
    boardY: L.pad + Math.max(0, (areaH - totalH) / 2),
    portrait: false,
    panelW,
  };
}

export function sudokuTotalHeight(cell) {
  return cell * 9 + numpadHeight(cell);
}
