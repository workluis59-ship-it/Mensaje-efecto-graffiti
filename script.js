const canvas = document.getElementById('spray');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

function sprayPaint(x, y, color) {
  for (let i = 0; i < 50; i++) {
    const offsetX = (Math.random() - 0.5) * 40;
    const offsetY = (Math.random() - 0.5) * 40;
    const alpha = Math.random() * 0.5;
    ctx.fillStyle = color || `rgba(${Math.floor(Math.random()*255)}, ${Math.floor(Math.random()*255)}, ${Math.floor(Math.random()*255)}, ${alpha})`;
    ctx.beginPath();
    ctx.arc(x + offsetX, y + offsetY, Math.random() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function measureTextWidth(text, font) {
  ctx.save();
  ctx.font = font;
  const width = ctx.measureText(text).width;
  ctx.restore();
  return width;
}

function makePointsForText(text, x, y, sizePx, step = 6) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "white";
  ctx.font = `900 ${sizePx}px Arial Black, Impact, system-ui, sans-serif`;
  ctx.fillText(text, x, y);

  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = img.data;
  const points = [];

  for (let yy = 0; yy < canvas.height; yy += step) {
    for (let xx = 0; xx < canvas.width; xx += step) {
      const a = data[(yy * canvas.width + xx) * 4 + 3];
      if (a > 128) points.push({ x: xx, y: yy });
    }
  }

  for (let i = points.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [points[i], points[j]] = [points[j], points[i]];
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  return points;
}

const size = Math.min(620, Math.floor(canvas.width * 0.38));
const font = `900 ${size}px Arial Black, Impact, system-ui, sans-serif`;

ctx.font = font;

const textI = "I";
const textHeart = "❤";
const textU = "U";

const widthI = measureTextWidth(textI, font);
const widthHeart = measureTextWidth(textHeart, font);
const widthU = measureTextWidth(textU, font);

const spacing = size * 0.25;
const totalWidth = widthI + widthHeart + widthU + spacing * 2;
const startX = (canvas.width - totalWidth) / 2;
const centerY = canvas.height / 2;

const posI = { x: startX + widthI / 2, y: centerY };
const posHeart = { x: posI.x + widthI / 2 + spacing + widthHeart / 2, y: centerY };
const posU = { x: posHeart.x + widthHeart / 2 + spacing + widthU / 2, y: centerY };

const phrasePoints = [
  makePointsForText(textI, posI.x, posI.y, size, 6),
  makePointsForText(textHeart, posHeart.x, posHeart.y, size, 6),
  makePointsForText(textU, posU.x, posU.y, size, 6)
];

let phraseIndex = 0;
let current = 0;
let cooldown = 0;
const speed = 15;

function animate() {
  if (phraseIndex >= phrasePoints.length) return;

  if (cooldown > 0) {
    cooldown--;
    requestAnimationFrame(animate);
    return;
  }

  const currentPhrase = phrasePoints[phraseIndex];
  for (let i = 0; i < speed && current < currentPhrase.length; i++) {
    const { x, y } = currentPhrase[current];
    sprayPaint(x, y, `rgba(255, ${Math.floor(Math.random()*100)}, ${Math.floor(Math.random()*100)}, 0.5)`);
    current++;
  }

  if (current >= currentPhrase.length) {
    phraseIndex++;
    current = 0;
    cooldown = 30;
  }

  requestAnimationFrame(animate);
}

animate();
