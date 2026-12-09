const WIDTH = 1080;
const HEIGHT = 1920;
const SAMPLE_WIDTH = 72;
const SAMPLE_HEIGHT = 128;
const SAMPLE_POSITIONS = [.04, .19, .36, .53, .71, .89];
const SAMPLE_BUDGET_MS = 9_000;
const HOOK_SKIP = 3.4;
const FRAME_ERROR = "O navegador não conseguiu ler um quadro do corte para gerar a capa.";

function waitForFrame(video, events, ready, signal, milliseconds, message) {
  signal?.throwIfAborted();
  if (video.error) return Promise.reject(new Error(message));
  if (ready()) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => done(new Error(message)), milliseconds);
    const check = () => { if (ready()) done(); };
    const error = () => done(new Error(message));
    const abort = () => done(signal.reason);

    function done(failure) {
      clearTimeout(timer);
      for (const name of events) video.removeEventListener(name, check);
      video.removeEventListener("error", error);
      signal?.removeEventListener("abort", abort);
      if (failure) reject(failure);
      else resolve();
    }

    for (const name of events) video.addEventListener(name, check);
    video.addEventListener("error", error, { once: true });
    signal?.addEventListener("abort", abort, { once: true });
    check();
  });
}


// Tipografia da capa: as mesmas fontes do site, carregadas antes de desenhar no canvas.
const HOOK_FAMILY = '"Russo One", Impact, "Arial Black", system-ui, sans-serif';
const CTA_FAMILY = '"Barlow Condensed", "Arial Narrow", "Arial Black", system-ui, sans-serif';
const FONT_FILES = [
  ["Russo One", "assets/russo-one.ttf", "400"],
  ["Barlow Condensed", "assets/barlow-condensed-extrabold.ttf", "800"],
];
const HIGHLIGHT = "#ffe135";
const TEXT = "#ffffff";
const OUTLINE = "#0b0610";
let fontsReady;

export function loadCoverFonts() {
  if (typeof document === "undefined" || !document.fonts) return Promise.resolve();
  fontsReady ??= Promise.all(FONT_FILES.map(async ([family, file, weight]) => {
    try {
      if (![...document.fonts].some(face => face.family.replace(/"/g, "") === family && face.status === "loaded")) {
        const face = new FontFace(family, "url(" + new URL(file, import.meta.url) + ")", { weight });
        document.fonts.add(await face.load());
      }
      await document.fonts.load(weight + " 64px \"" + family + "\"");
    } catch {
      // Sem a fonte do projeto, a capa usa Impact/Arial Black.
    }
  }));
  return fontsReady;
}

// "Você reparou na *polícia*?" -> palavras em maiúsculas, com as marcadas em destaque.
function coverWords(value, fallback) {
  let text = String(value ?? "").replace(/\s+/gu, " ").trim();
  if (!text.replace(/\*/g, "").trim()) text = fallback;
  if (!/\*[^*]+\*/.test(text)) {
    // Sem marcação, destaca a última palavra longa para a capa nunca ficar monocromática.
    const words = text.split(" ");
    const index = words.map((word, i) => [word, i]).reverse().find(([word]) => word.replace(/[^\p{L}\p{N}]/gu, "").length >= 4)?.[1];
    if (index !== undefined) words[index] = "*" + words[index] + "*";
    text = words.join(" ");
  }
  // Cada palavra tem trechos (runs) com a própria cor: "*polícia*?" vira POLÍCIA amarelo + "?" branco, sem espaço.
  const result = [];
  let runs = [];
  let highlighted = false;
  const push = () => {
    const word = runs.filter(run => run.text);
    if (word.length) result.push({ runs: word, text: word.map(run => run.text).join("") });
    runs = [];
  };
  for (const char of text.toLocaleUpperCase("pt-BR")) {
    if (char === "*") {
      highlighted = !highlighted;
      continue;
    }
    if (char === " ") {
      push();
      continue;
    }
    if (runs.at(-1)?.highlighted === highlighted) runs.at(-1).text += char;
    else runs.push({ text: char, highlighted });
  }
  push();
  // Nomes do jogo nunca quebram no meio.
  for (let i = result.length - 2; i >= 0; i--) {
    if (/^(?:GTA|VICE)$/.test(result[i].text) && /^(?:VI|6|5|V|CITY)\b/.test(result[i + 1].text)) {
      const runs = [...result[i].runs, { text: " ", highlighted: result[i].runs.at(-1).highlighted }, ...result[i + 1].runs];
      result.splice(i, 2, { runs, text: runs.map(run => run.text).join("") });
    }
  }
  return result.slice(0, 24);
}

function wrapWords(context, words, width) {
  const space = context.measureText(" ").width;
  const lines = [];
  let line = [];
  let lineWidth = 0;
  for (const word of words) {
    const wordWidth = context.measureText(word.text).width;
    const joined = line.length ? lineWidth + space + wordWidth : wordWidth;
    if (line.length && joined > width) {
      lines.push({ words: line, width: lineWidth });
      line = [word];
      lineWidth = wordWidth;
    } else {
      line.push(word);
      lineWidth = joined;
    }
  }
  if (line.length) lines.push({ words: line, width: lineWidth });
  return lines;
}

// Maior fonte que cabe em maxLines; depois estreita a largura para equilibrar as linhas
// (evita uma palavra sozinha na última linha).
function layoutWords(context, words, width, maxLines, largest, smallest, font) {
  let size = largest;
  let lines;
  for (;; size -= 4) {
    context.font = font(size);
    lines = wrapWords(context, words, width);
    const widest = Math.max(...lines.map(line => line.width));
    if ((lines.length <= maxLines && widest <= width) || size <= smallest) break;
  }
  const count = lines.length;
  let low = width * .45;
  let high = width;
  for (let step = 0; step < 10; step++) {
    const middle = (low + high) / 2;
    if (wrapWords(context, words, middle).length <= count) high = middle;
    else low = middle;
  }
  const balanced = wrapWords(context, words, high);
  if (balanced.length === count && Math.max(...balanced.map(line => line.width)) <= width) lines = balanced;
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    const last = lines.at(-1);
    const word = last.words.at(-1);
    last.words = [...last.words.slice(0, -1), {
      runs: [...word.runs, { text: "…", highlighted: word.runs.at(-1).highlighted }], text: word.text + "…",
    }];
  }
  return { lines, size, font: font(size) };
}

function drawRoundedRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
  context.fill();
}

const BADGE_HEIGHT = 70;
const BADGE_GAP = 30;

function drawBadge(context, label, centerX, top) {
  context.font = "400 44px " + HOOK_FAMILY;
  const width = Math.ceil(context.measureText(label).width) + 64;
  const left = centerX - width / 2;
  context.save();
  context.shadowColor = "rgba(0,0,0,.45)";
  context.shadowBlur = 18;
  const fill = context.createLinearGradient(left, 0, left + width, 0);
  fill.addColorStop(0, "#ff4fa3");
  fill.addColorStop(1, "#ff9a3c");
  context.fillStyle = fill;
  drawRoundedRect(context, left, top, width, BADGE_HEIGHT, BADGE_HEIGHT / 2);
  context.restore();
  context.fillStyle = "#ffffff";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(label, centerX, top + BADGE_HEIGHT / 2 + 2);
  context.textAlign = "left";
}

function forEachRun(context, placed, space, draw) {
  for (const { line, x, y } of placed) {
    let cursor = x;
    for (const word of line.words) {
      for (const run of word.runs) {
        draw(run, cursor, y);
        cursor += context.measureText(run.text).width;
      }
      cursor += space;
    }
  }
}

function drawHookLines(context, layout, centerX, top) {
  const spacing = layout.size * 1.1;
  context.font = layout.font;
  const space = context.measureText(" ").width;
  const placed = layout.lines.map((line, index) => ({ line, x: centerX - line.width / 2, y: top + index * spacing }));
  context.textBaseline = "top";
  context.lineJoin = "round";
  context.miterLimit = 2;
  // Contorno grosso e sombra primeiro, preenchimento depois: as linhas não se sobrepõem.
  context.save();
  context.shadowColor = "rgba(0,0,0,.65)";
  context.shadowBlur = layout.size * .28;
  context.shadowOffsetY = layout.size * .06;
  context.lineWidth = Math.max(8, Math.round(layout.size * .17));
  context.strokeStyle = OUTLINE;
  forEachRun(context, placed, space, (run, x, y) => context.strokeText(run.text, x, y));
  context.restore();
  forEachRun(context, placed, space, (run, x, y) => {
    context.fillStyle = run.highlighted ? HIGHLIGHT : TEXT;
    context.fillText(run.text, x, y);
  });
}

function layoutCta(context, cta, width) {
  const text = String(cta ?? "").replace(/\*/g, "").replace(/\s+/g, " ").trim().toLocaleUpperCase("pt-BR");
  if (!text) return;
  const words = text.split(" ").map(word => ({ runs: [{ text: word, highlighted: false }], text: word }));
  const layout = layoutWords(context, words, width - 150, 2, 60, 40, size => "800 " + size + "px " + CTA_FAMILY);
  context.font = layout.font;
  const lineHeight = layout.size * 1.02;
  return { ...layout, lineHeight, textWidth: Math.max(...layout.lines.map(line => line.width)),
    height: Math.ceil(lineHeight * layout.lines.length + 38) };
}

function drawCta(context, cta, centerX, top) {
  context.font = cta.font;
  const space = context.measureText(" ").width;
  const arrow = cta.size * .5;
  const pillWidth = Math.ceil(cta.textWidth + arrow + 120);
  const left = centerX - pillWidth / 2;
  context.save();
  context.shadowColor = "rgba(0,0,0,.5)";
  context.shadowBlur = 22;
  context.fillStyle = HIGHLIGHT;
  drawRoundedRect(context, left, top, pillWidth, cta.height, Math.min(44, cta.height / 2));
  context.restore();
  context.fillStyle = "#16101c";
  context.textBaseline = "top";
  const textLeft = left + 48;
  const placed = cta.lines.map((line, index) => ({
    line, x: textLeft + (cta.textWidth - line.width) / 2, y: top + 21 + index * cta.lineHeight,
  }));
  forEachRun(context, placed, space, (run, x, y) => context.fillText(run.text, x, y));
  // Seta para baixo: aponta para a área de comentários.
  const ax = textLeft + cta.textWidth + 26 + arrow / 2;
  const ay = top + cta.height / 2;
  context.beginPath();
  context.moveTo(ax - arrow / 2, ay - arrow * .3);
  context.lineTo(ax + arrow / 2, ay - arrow * .3);
  context.lineTo(ax, ay + arrow * .45);
  context.closePath();
  context.fill();
}

// Zona segura do 9:16: abaixo das abas do app (topo) e acima da legenda e dos botões (base).
const SAFE_TOP = 170;
const SAFE_BOTTOM = 1540;

// Faixa ocupada pela cena nítida. Vídeos horizontais viram 9:16 com fundo desfocado em cima e
// embaixo; nesse caso o gancho vai na faixa de cima e o CTA na de baixo, sem tapar a cena.
function contentBand(aspect) {
  if (!Number.isFinite(aspect) || aspect <= 0) return { top: 0, bottom: HEIGHT };
  const height = Math.min(HEIGHT, WIDTH / aspect);
  return { top: (HEIGHT - height) / 2, bottom: (HEIGHT + height) / 2 };
}

// Lê a capa já desenhada: linhas desfocadas têm quase nenhuma variação entre pixels vizinhos.
function detectContentBand(context) {
  try {
    const step = 6;
    const rows = [];
    const data = context.getImageData(0, 0, WIDTH, HEIGHT).data;
    for (let y = 0; y < HEIGHT; y += step) {
      let energy = 0;
      for (let x = 8; x < WIDTH - 8; x += 4) {
        const i = (y * WIDTH + x) * 4;
        energy += Math.abs(data[i] - data[i + 16]) + Math.abs(data[i + 1] - data[i + 17]) + Math.abs(data[i + 2] - data[i + 18]);
      }
      rows.push(energy);
    }
    const middle = rows.slice(Math.floor(rows.length * .45), Math.ceil(rows.length * .55)).sort((a, b) => a - b);
    const reference = middle[Math.floor(middle.length / 2)];
    if (!reference) return { top: 0, bottom: HEIGHT };
    const sharp = rows.map(value => value > reference * .25);
    const top = sharp.indexOf(true) * step;
    const bottom = (sharp.lastIndexOf(true) + 1) * step;
    // Faixas pequenas são ruído (céu liso, parede): só conta como letterbox se for clara.
    if (top < 260 || HEIGHT - bottom < 260) return { top: 0, bottom: HEIGHT };
    return { top, bottom };
  } catch {
    return { top: 0, bottom: HEIGHT };
  }
}

function hookLayout(context, hook, width, maxHeight) {
  const words = coverWords(hook, "GTA VI");
  const characters = words.reduce((sum, word) => sum + word.text.length, 0);
  let largest = 132;
  let layout;
  for (;;) {
    layout = layoutWords(context, words, width, characters > 34 ? 4 : 3, largest, 64,
      size => "400 " + size + "px " + HOOK_FAMILY);
    if (layout.lines.length * layout.size * 1.1 <= maxHeight || largest <= 64) return layout;
    largest -= 6;
  }
}

function paintText(context, { hook, cta, badge = "GTA VI", band = { top: 0, bottom: HEIGHT }, withCta = true }) {
  const textWidth = WIDTH * .86;
  const centerX = WIDTH / 2;
  const action = withCta ? layoutCta(context, cta, textWidth) : undefined;
  const badgeSpace = badge ? BADGE_HEIGHT + BADGE_GAP : 0;
  const letterbox = band.top >= 260;
  let hookTop;
  let layout;
  let ctaTop;
  if (letterbox) {
    // Gancho encostado no topo da cena; se não couber na faixa, invade um pouco a cena.
    const room = Math.max(band.top - 28 - SAFE_TOP, 300);
    layout = hookLayout(context, hook, textWidth, Math.max(room - badgeSpace, 180));
    const hookHeight = layout.lines.length * layout.size * 1.1;
    hookTop = Math.max(SAFE_TOP + badgeSpace, band.top - 28 - hookHeight);
    if (action) ctaTop = Math.min(band.bottom + 34, SAFE_BOTTOM - action.height);
  } else {
    // Vídeo vertical: bloco único centrado no terço superior (fica visível no recorte 3:4 do perfil).
    layout = hookLayout(context, hook, textWidth, 620);
    const hookHeight = layout.lines.length * layout.size * 1.1;
    const block = badgeSpace + hookHeight + (action ? 28 + action.height : 0);
    hookTop = Math.max(SAFE_TOP + badgeSpace, HEIGHT * .36 - block / 2 + badgeSpace);
    if (action) ctaTop = hookTop + hookHeight + 28;
  }
  if (badge) drawBadge(context, badge, centerX, hookTop - badgeSpace);
  drawHookLines(context, layout, centerX, hookTop);
  if (action) drawCta(context, action, centerX, ctaTop);
}

function shadeForText(context, band) {
  if (band.top >= 260) {
    // Fundo desfocado: escurece bem as faixas de texto e deixa a cena intacta.
    const top = context.createLinearGradient(0, 0, 0, band.top);
    top.addColorStop(0, "rgba(8,4,14,.78)");
    top.addColorStop(1, "rgba(8,4,14,.55)");
    context.fillStyle = top;
    context.fillRect(0, 0, WIDTH, band.top);
    const bottom = context.createLinearGradient(0, band.bottom, 0, HEIGHT);
    bottom.addColorStop(0, "rgba(8,4,14,.55)");
    bottom.addColorStop(1, "rgba(8,4,14,.85)");
    context.fillStyle = bottom;
    context.fillRect(0, band.bottom, WIDTH, HEIGHT - band.bottom);
    return;
  }
  // Escurece a faixa do texto e as bordas, sem apagar o centro da cena.
  const shade = context.createLinearGradient(0, 0, 0, HEIGHT);
  shade.addColorStop(0, "rgba(8,4,14,.55)");
  shade.addColorStop(.18, "rgba(8,4,14,.62)");
  shade.addColorStop(.52, "rgba(8,4,14,.34)");
  shade.addColorStop(.70, "rgba(8,4,14,0)");
  shade.addColorStop(.86, "rgba(8,4,14,.12)");
  shade.addColorStop(1, "rgba(8,4,14,.55)");
  context.fillStyle = shade;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  const vignette = context.createRadialGradient(WIDTH / 2, HEIGHT * .5, HEIGHT * .3, WIDTH / 2, HEIGHT * .5, HEIGHT * .75);
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(0,0,0,.35)");
  context.fillStyle = vignette;
  context.fillRect(0, 0, WIDTH, HEIGHT);
}

function paintCover(context, hook, cta, badge) {
  const band = detectContentBand(context);
  shadeForText(context, band);
  paintText(context, { hook, cta, badge, band });
}

// Arte do gancho para os primeiros segundos do vídeo: mesmo texto da capa, fundo transparente.
export async function renderHookOverlay({ hook, badge = "GTA VI", sourceAspect, signal } = {}) {
  signal?.throwIfAborted();
  await loadCoverFonts();
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("O navegador não conseguiu desenhar o gancho do vídeo.");
  try {
    paintText(context, { hook, badge, band: contentBand(sourceAspect), withCta: false });
    return await encodeImage(canvas, signal, "image/png");
  } finally {
    canvas.width = canvas.height = 1;
  }
}

function drawFrame(context, video, width, height) {
  const scale = Math.max(width / video.videoWidth, height / video.videoHeight);
  const frameWidth = video.videoWidth * scale;
  const frameHeight = video.videoHeight * scale;
  context.drawImage(video, (width - frameWidth) / 2, (height - frameHeight) / 2, frameWidth, frameHeight);
}

function scoreFrame(pixels) {
  const luminance = new Float32Array(SAMPLE_WIDTH * SAMPLE_HEIGHT);
  let exposure = 0;
  let variance = 0;
  let detail = 0;
  let color = 0;
  let dark = 0;
  let blown = 0;
  let total = 0;

  for (let y = 0; y < SAMPLE_HEIGHT; y++) {
    for (let x = 0; x < SAMPLE_WIDTH; x++) {
      const i = y * SAMPLE_WIDTH + x;
      const [red, green, blue] = [pixels[i * 4], pixels[i * 4 + 1], pixels[i * 4 + 2]];
      const value = (.2126 * red + .7152 * green + .0722 * blue) / 255;
      luminance[i] = value;
      // The source frame is usually centered over blurred fill, below the top margin and above the cover text.
      const weight = x >= 8 && x < 64 && y >= 32 && y < 88 ? 2 : .5;
      total += weight;
      exposure += value * weight;
      variance += value * value * weight;
      if (value < .10) dark += weight;
      if (value > .96) blown += weight;
      color += (Math.max(red, green, blue) - Math.min(red, green, blue)) / 255 * weight;
      const horizontal = x ? Math.abs(value - luminance[i - 1]) : 0;
      const vertical = y ? Math.abs(value - luminance[i - SAMPLE_WIDTH]) : 0;
      detail += Math.min((horizontal + vertical) / 2, .24) * weight;
    }
  }

  const average = exposure / total;
  const contrast = Math.sqrt(Math.max(0, variance / total - average * average));
  const flat = detail / total < .012 || contrast < .06;
  const darkCard = dark / total > .70 && (dark + blown) / total > .82;
  return 1 - 1.8 * Math.abs(average - .50) + 4.5 * detail / total
    + Math.min(contrast, .30) + .4 * color / total
    - .9 * dark / total - .6 * blown / total - .55 * Number(flat) - .65 * Number(darkCard);
}

function frameTimeInClip(time, duration) {
  return Number.isFinite(duration) ? Math.max(0, Math.min(time, duration - .05)) : 0;
}

async function seekFrame(video, target, signal, timeout) {
  signal?.throwIfAborted();
  if (Math.abs(video.currentTime - target) > .01) video.currentTime = target;
  const ready = () => !video.seeking && video.readyState >= 2 && video.videoWidth > 0
    && video.videoHeight > 0 && Math.abs(video.currentTime - target) < .20;
  await waitForFrame(video, ["seeked", "loadeddata"], ready, signal, timeout, FRAME_ERROR);
}

export async function sampleVisualActivity(video, times, signal) {
  const activity = new Map();
  const restoreTime = video.currentTime;
  const sample = document.createElement("canvas");
  sample.width = 64;
  sample.height = 36;
  const context = sample.getContext("2d", { willReadFrequently: true });
  if (!context || video.error) return activity;
  const deadline = performance.now() + SAMPLE_BUDGET_MS;
  const pixels = () => {
    context.drawImage(video, 0, 0, sample.width, sample.height);
    return context.getImageData(0, 0, sample.width, sample.height).data;
  };
  try {
    await waitForFrame(video, ["loadedmetadata"], () => video.readyState >= 1, signal, 2_000, FRAME_ERROR);
    for (const time of new Set(times)) {
      if (performance.now() >= deadline) break;
      await seekFrame(video, frameTimeInClip(time, video.duration), signal, Math.min(1_500, deadline - performance.now()));
      const before = pixels();
      await seekFrame(video, frameTimeInClip(time + .8, video.duration), signal, Math.min(1_500, deadline - performance.now()));
      const after = pixels();
      let change = 0;
      for (let i = 0; i < before.length; i += 4) {
        change += Math.abs(before[i] - after[i]) + Math.abs(before[i + 1] - after[i + 1])
          + Math.abs(before[i + 2] - after[i + 2]);
      }
      activity.set(time, change);
    }
  } catch {
    signal?.throwIfAborted();
    // A format that only FFmpeg decodes can still be cut at evenly spaced times.
  } finally {
    if (!video.error && video.readyState >= 1 && video.currentTime !== restoreTime) video.currentTime = restoreTime;
    sample.width = sample.height = 1;
  }
  return activity;
}

async function selectFrame(context, video, cueTime, frameTime, signal) {
  if (Number.isFinite(frameTime)) {
    await seekFrame(video, frameTimeInClip(frameTime, video.duration), signal, 10_000);
    drawFrame(context, video, WIDTH, HEIGHT);
    return;
  }

  // Os primeiros segundos podem ter o gancho queimado no vídeo: a capa usa quadros depois dele.
  const skip = video.duration > HOOK_SKIP * 2.5 ? HOOK_SKIP : 0;
  const cue = Number.isFinite(cueTime) ? frameTimeInClip(Math.max(skip, cueTime), video.duration) : undefined;
  const times = SAMPLE_POSITIONS.map((position) =>
    frameTimeInClip(skip + (video.duration - skip) * position, video.duration));
  if (cue !== undefined) {
    const closest = times.reduce((best, time, index) =>
      Math.abs(time - cue) < Math.abs(times[best] - cue) ? index : best, 0);
    times[closest] = cue;
  }
  const sample = document.createElement("canvas");
  sample.width = SAMPLE_WIDTH;
  sample.height = SAMPLE_HEIGHT;
  const analysis = sample.getContext("2d", { willReadFrequently: true });
  const deadline = performance.now() + SAMPLE_BUDGET_MS;
  let best;
  try {
    for (const time of new Set(times)) {
      if (!analysis) break;
      const remaining = deadline - performance.now();
      if (remaining <= 0) break;
      try {
        await seekFrame(video, time, signal, Math.min(remaining, best === undefined ? 3_500 : 1_800));
      } catch (error) {
        if (signal?.aborted || video.error) throw error;
        continue;
      }
      drawFrame(analysis, video, SAMPLE_WIDTH, SAMPLE_HEIGHT);
      const pixels = analysis.getImageData(0, 0, SAMPLE_WIDTH, SAMPLE_HEIGHT).data;
      const affinity = cue === undefined ? 0 : .16 * Math.max(0, 1 - Math.abs(time - cue) / 12);
      const score = scoreFrame(pixels) + affinity;
      if (best === undefined || score > best) {
        best = score;
        drawFrame(context, video, WIDTH, HEIGHT);
      }
    }
  } finally {
    sample.width = sample.height = 1;
  }
  if (best === undefined) {
    await seekFrame(video, frameTimeInClip(skip, video.duration), signal, 5_000);
    drawFrame(context, video, WIDTH, HEIGHT);
  }
}

function encodeImage(canvas, signal, type = "image/jpeg") {
  signal?.throwIfAborted();
  return new Promise((resolve, reject) => {
    const failure = new Error("O navegador não conseguiu salvar a imagem da capa.");
    const timer = setTimeout(() => done(failure), 12_000);
    const abort = () => done(signal.reason);

    function done(error, blob) {
      clearTimeout(timer);
      signal?.removeEventListener("abort", abort);
      if (error) reject(error);
      else resolve(blob);
    }

    signal?.addEventListener("abort", abort, { once: true });
    try {
      canvas.toBlob((blob) => done(blob ? null : failure, blob), type, .92);
    } catch (error) {
      done(error);
    }
  });
}

export async function generateCover(videoBlob, { hook, cta, badge = "GTA VI", cueTime, frameTime, signal } = {}) {
  signal?.throwIfAborted();
  const video = document.createElement("video");
  const canvas = document.createElement("canvas");
  const url = URL.createObjectURL(videoBlob);
  try {
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.setAttribute("aria-hidden", "true");
    Object.assign(video.style, {
      position: "fixed", top: "0", left: "0", width: "1px", height: "1px",
      opacity: "0", pointerEvents: "none",
    });
    document.body.append(video);
    video.src = url;
    await waitForFrame(video, ["loadedmetadata"], () => video.readyState >= 1, signal, 20_000, FRAME_ERROR);

    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("O navegador não conseguiu abrir o editor de capa.");
    await loadCoverFonts();
    // Leve reforço de contraste e cor, como numa miniatura feita à mão.
    context.filter = "contrast(1.08) saturate(1.18)";
    await selectFrame(context, video, cueTime, frameTime, signal);
    context.filter = "none";
    paintCover(context, hook, cta, badge);
    return await encodeImage(canvas, signal);
  } finally {
    video.pause();
    video.removeAttribute("src");
    video.load();
    video.remove();
    URL.revokeObjectURL(url);
    canvas.width = canvas.height = 1;
  }
}
