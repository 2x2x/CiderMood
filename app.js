const flavors = [
  { name: 'Вишня', title: 'Вишнёвый сидр', emoji: '🍒', color: '#d94c58', text: 'Яркий, заметный и с характером. Сегодня ты умеешь превратить обычный день в маленькое событие.' },
  { name: 'Манго', title: 'Манговый сидр', emoji: '🥭', color: '#f2a33b', text: 'Солнечный оптимист. Даже если вокруг понедельник, внутри у тебя уже отпуск.' },
  { name: 'Арбуз', title: 'Арбузный сидр', emoji: '🍉', color: '#e96b75', text: 'Лёгкий на подъём и душа компании. Там, где ты, всегда немного лето.' },
  { name: 'Ананас', title: 'Ананасовый сидр', emoji: '🍍', color: '#e8bf3f', text: 'Снаружи колючий, внутри золотой. Не всем открываешься сразу, зато свои знают цену.' },
  { name: 'Груша', title: 'Грушевый сидр', emoji: '🍐', color: '#a9bd59', text: 'Спокойствие, уют и здравый смысл. Сегодня ты — тот самый человек, рядом с которым хорошо.' },
  { name: 'Яблоко', title: 'Яблочный сидр', emoji: '🍎', color: '#c94345', text: 'Классика, которая не надоедает. Надёжный, бодрый и всегда в нужный момент.' },
  { name: 'Клубника', title: 'Клубничный сидр', emoji: '🍓', color: '#e65c78', text: 'Немного романтики, немного озорства. Сегодня ты умеешь нравиться без лишних усилий.' },
  { name: 'Банан', title: 'Банановый сидр', emoji: '🍌', color: '#e8d04c', text: 'Главный генератор хорошего настроения. Не усложняй — иногда лучший план просто улыбнуться.' },
  { name: 'Лимон', title: 'Лимонный сидр', emoji: '🍋', color: '#c6c94b', text: 'Бодрый и с искрой. Ты умеешь встряхнуть компанию и добавить перчинки в любой разговор.' },
  { name: 'Апельсин', title: 'Апельсиновый сидр', emoji: '🍊', color: '#ed8738', text: 'Энергия на максимуме. Сегодня хочется движения, новых идей и побольше ярких впечатлений.' },
  { name: 'Виноград', title: 'Виноградный сидр', emoji: '🍇', color: '#8663ae', text: 'Ценитель красивых моментов. Ты знаешь толк в атмосфере, деталях и хорошей компании.' },
  { name: 'Лайм', title: 'Лаймовый сидр', emoji: '🍈', color: '#86b95a', text: 'Свежий взгляд и независимый характер. Ты не боишься идти своим маршрутом.' },
  { name: 'Черника', title: 'Черничный сидр', emoji: '🫐', color: '#657eb5', text: 'Загадочный интеллектуал. Сначала наблюдаешь, потом выдаёшь самое меткое замечание вечера.' },
  { name: 'Малина', title: 'Малиновый сидр', emoji: '🍓', color: '#c94d83', text: 'Яркий, эмоциональный и настоящий. С тобой точно не бывает пресно.' },
  { name: 'Зелёное яблоко', title: 'Сидр из зелёного яблока', emoji: '🍏', color: '#6ca85b', text: 'Свежесть, драйв и лёгкая дерзость. Сегодня ты готов начать что-то совершенно новое.' }
];

const canvas = document.getElementById('wheel');
const ctx = canvas.getContext('2d');
const spinButton = document.getElementById('spinButton');
const resultPanel = document.getElementById('result');
const statusEl = document.getElementById('status');
const TAU = Math.PI * 2;
const slice = TAU / flavors.length;
let rotation = 0;
let spinning = false;
let lastResult = null;

function drawWheel(angle = rotation) {
  const cx = 360, cy = 360, radius = 338;
  ctx.clearRect(0, 0, 720, 720);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  flavors.forEach((flavor, i) => {
    const start = -Math.PI / 2 + i * slice;
    const end = start + slice;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius, start, end);
    ctx.closePath();
    ctx.fillStyle = flavor.color;
    ctx.fill();
    ctx.strokeStyle = '#fff2d2';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.save();
    ctx.rotate(start + slice / 2);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fffdf3';
    ctx.shadowColor = '#0008';
    ctx.shadowBlur = 3;
    ctx.font = 'bold 25px system-ui, sans-serif';
    ctx.fillText(flavor.emoji, radius - 24, -5);
    ctx.font = '800 16px system-ui, sans-serif';
    ctx.fillText(flavor.name, radius - 24, 20);
    ctx.restore();
  });
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, TAU);
  ctx.strokeStyle = '#f7d77d';
  ctx.lineWidth = 12;
  ctx.stroke();
  ctx.restore();
}

function spin() {
  if (spinning) return;
  spinning = true;
  spinButton.disabled = true;
  resultPanel.classList.add('hidden');
  statusEl.textContent = 'Колесо выбирает твой вкус…';
  const chosen = Math.floor(Math.random() * flavors.length);
  const current = ((rotation % TAU) + TAU) % TAU;
  const targetAngle = -((chosen + 0.5) * slice);
  const extraTurns = 6 + Math.floor(Math.random() * 3);
  const delta = extraTurns * TAU + targetAngle - current;
  const startRotation = rotation;
  const duration = 4800 + Math.random() * 700;
  const startTime = performance.now();
  function frame(now) {
    const t = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - t, 5);
    rotation = startRotation + delta * eased;
    drawWheel();
    if (t < 1) {
      requestAnimationFrame(frame);
    } else {
      rotation = targetAngle;
      drawWheel();
      showResult(chosen);
      spinning = false;
      spinButton.disabled = false;
    }
  }
  requestAnimationFrame(frame);
}

function showResult(index) {
  lastResult = flavors[index];
  document.getElementById('resultEmoji').textContent = lastResult.emoji;
  document.getElementById('resultName').textContent = lastResult.title;
  document.getElementById('resultText').textContent = lastResult.text;
  resultPanel.classList.remove('hidden');
  statusEl.textContent = 'Есть совпадение! Вот твой вкус на сегодня.';
  resultPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function wrapText(context, text, x, y, maxWidth, lineHeight) {
  const words = text.split(/\s+/);
  let line = '';
  const lines = [];
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (context.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  lines.forEach((item, index) => context.fillText(item, x, y + index * lineHeight));
  return lines.length;
}

async function createResultImage(flavor) {
  const card = document.createElement('canvas');
  card.width = 1080;
  card.height = 1350;
  const c = card.getContext('2d');

  const bg = c.createLinearGradient(0, 0, 1080, 1350);
  bg.addColorStop(0, '#173d30');
  bg.addColorStop(1, '#102a22');
  c.fillStyle = bg;
  c.fillRect(0, 0, card.width, card.height);

  // Rounded card frame
  c.strokeStyle = 'rgba(221, 211, 163, 0.22)';
  c.lineWidth = 3;
  c.beginPath();
  c.roundRect(52, 48, 976, 1254, 82);
  c.stroke();

  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#e7c96b';
  c.font = '800 42px system-ui, sans-serif';
  c.letterSpacing = '10px';
  c.fillText('СЕГОДНЯ ТЫ —', 540, 155);

  c.font = '190px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
  c.fillText(flavor.emoji, 540, 410);

  c.fillStyle = '#fff1d0';
  c.letterSpacing = '0px';
  const titleFont = flavor.title.length > 19 ? 66 : 82;
  c.font = `800 ${titleFont}px system-ui, sans-serif`;
  wrapText(c, flavor.title, 540, 635, 880, titleFont * 1.15);

  c.fillStyle = '#d2e0d5';
  c.font = '42px system-ui, sans-serif';
  const textLines = wrapText(c, flavor.text, 540, 850, 850, 66);

  c.fillStyle = 'rgba(231, 201, 107, .85)';
  c.font = '700 28px system-ui, sans-serif';
  c.fillText('КАКОЙ ТЫ СЕГОДНЯ СИДР?', 540, 1190);

  c.fillStyle = 'rgba(210, 224, 213, .58)';
  c.font = '24px system-ui, sans-serif';
  c.fillText('CiderMood  •  t.me/CiderMoodBot', 540, 1245);

  return new Promise((resolve, reject) => {
    card.toBlob(blob => blob ? resolve(blob) : reject(new Error('Не удалось создать PNG')), 'image/png');
  });
}

async function shareResult() {
  if (!lastResult) return;

  const shareButton = document.getElementById('shareButton');
  shareButton.disabled = true;
  statusEl.textContent = 'Готовим твою карточку…';

  try {
    const blob = await createResultImage(lastResult);
    const file = new File([blob], 'cidermood-result.png', { type: 'image/png' });
    const shareText = `Сегодня я — ${lastResult.title} ${lastResult.emoji}!\n${lastResult.text}\nА какой ты сегодня сидр?`;

    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: 'Мой результат CiderMood',
          text: shareText
        });
        statusEl.textContent = 'Карточка готова к отправке 🍏';
        return;
      } catch (error) {
        if (error && error.name === 'AbortError') {
          statusEl.textContent = 'Отправка отменена. Карточку можно сохранить.';
          return;
        }
        // Continue to download fallback.
      }
    }

    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = 'cidermood-result.png';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 30000);
    statusEl.textContent = 'Карточка сохранена. Прикрепи PNG к сообщению в Telegram.';
  } catch (error) {
    console.error('CiderMood share error:', error);
    statusEl.textContent = 'Не удалось создать карточку. Попробуй ещё раз.';
  } finally {
    shareButton.disabled = false;
  }
}

spinButton.addEventListener('click', spin);
document.getElementById('againButton').addEventListener('click', spin);
document.getElementById('shareButton').addEventListener('click', shareResult);

const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
  tg.setHeaderColor?.('#10251f');
  tg.setBackgroundColor?.('#10251f');
}
drawWheel();
