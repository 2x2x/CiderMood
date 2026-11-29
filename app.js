const flavors = [
  { name: 'Вишня', title: 'Вишнёвый сидр', emoji: '🍒', color: '#d94c58', text: 'Яркий, заметный и с характером. Сегодня ты умеешь превратить обычный день в маленькое событие.' },
  { name: 'Манго', title: 'Манговый сидр', emoji: '🥭', color: '#f2a33b', text: 'Солнечный оптимист. Даже если вокруг понедельник, внутри у тебя уже отпуск.' },
  { name: 'Арбуз', title: 'Арбузный сидр', emoji: '🍉', color: '#e96b75', text: 'Лёгкий на подъём и душа компании. Там, где ты, всегда немного лето.' },
  { name: 'Ананас', title: 'Ананасовый сидр', emoji: '🍍', color: '#e8bf3f', text: 'Снаружи колючий, внутри золотой. Не всем открываешься сразу, зато свои знают цену.' },
  { key: 'pear', name: 'Груша', title: 'Грушевый сидр', emoji: '🍐', color: '#a9bd59', text: 'Спокойствие, уют и здравый смысл. Сегодня ты — тот самый человек, рядом с которым хорошо.', key: 'pear' },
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
const WORKER_URL = 'https://cidermood-share.serejasokolov.workers.dev'; // заменить после публикации Worker
let rotation = 0;
let spinning = false;
let lastResult = null;
let preparedMessageId = null;

function drawWheel(angle = rotation) {
  const cx = 360, cy = 360, radius = 338;
  ctx.clearRect(0, 0, 720, 720);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle);
  flavors.forEach((flavor, i) => {
    const start = -Math.PI / 2 + i * slice, end = start + slice;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, radius, start, end); ctx.closePath();
    ctx.fillStyle = flavor.color; ctx.fill(); ctx.strokeStyle = '#fff2d2'; ctx.lineWidth = 5; ctx.stroke();
    ctx.save(); ctx.rotate(start + slice / 2); ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fffdf3'; ctx.shadowColor = '#0008'; ctx.shadowBlur = 3;
    ctx.font = 'bold 25px system-ui, sans-serif'; ctx.fillText(flavor.emoji, radius - 24, -5);
    ctx.font = '800 16px system-ui, sans-serif'; ctx.fillText(flavor.name, radius - 24, 20); ctx.restore();
  });
  ctx.beginPath(); ctx.arc(0, 0, radius, 0, TAU); ctx.strokeStyle = '#f7d77d'; ctx.lineWidth = 12; ctx.stroke(); ctx.restore();
}
function spin() {
  if (spinning) return;
  spinning = true; spinButton.disabled = true; resultPanel.classList.add('hidden');
  statusEl.textContent = 'Колесо выбирает твой вкус…';
  const chosen = Math.floor(Math.random() * flavors.length);
  const current = ((rotation % TAU) + TAU) % TAU;
  const targetAngle = -((chosen + 0.5) * slice);
  const delta = (6 + Math.floor(Math.random() * 3)) * TAU + targetAngle - current;
  const startRotation = rotation, duration = 4800 + Math.random() * 700, startTime = performance.now();
  function frame(now) {
    const t = Math.min(1, (now - startTime) / duration), eased = 1 - Math.pow(1 - t, 5);
    rotation = startRotation + delta * eased; drawWheel();
    if (t < 1) requestAnimationFrame(frame);
    else { rotation = targetAngle; drawWheel(); showResult(chosen); spinning = false; spinButton.disabled = false; }
  }
  requestAnimationFrame(frame);
}
function showResult(index) {
  lastResult = flavors[index]; preparedMessageId = null;
  const shareButton = document.getElementById('shareButton');
  shareButton.textContent = 'ПОДЕЛИТЬСЯ РЕЗУЛЬТАТОМ';
  shareButton.disabled = false;
  document.getElementById('resultEmoji').textContent = lastResult.emoji;
  document.getElementById('resultName').textContent = lastResult.title;
  document.getElementById('resultText').textContent = lastResult.text;
  resultPanel.classList.remove('hidden');
  statusEl.textContent = 'Есть совпадение! Вот твой вкус на сегодня.';
  resultPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
async function shareResult() {
  if (!lastResult) return;
  const tg = window.Telegram?.WebApp;
  const shareButton = document.getElementById('shareButton');
  if (lastResult.key !== 'pear') {
    const text = `Сегодня я — ${lastResult.title} ${lastResult.emoji}!\n${lastResult.text}\nА какой ты сегодня сидр?`;
    if (tg?.switchInlineQuery) { tg.switchInlineQuery(text, ['users', 'groups']); return; }
    const url = `https://t.me/share/url?url=${encodeURIComponent(location.href)}&text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener'); return;
  }
  if (!tg?.initData || typeof tg.shareMessage !== 'function') {
    statusEl.textContent = 'Открой игру через Telegram, чтобы отправить карточку.'; return;
  }
  if (preparedMessageId) {
    tg.shareMessage(preparedMessageId, (error) => {
      if (error) statusEl.textContent = `Не удалось открыть отправку: ${error}`;
      else statusEl.textContent = 'Выбери чат и отправь карточку 🍐';
    });
    return;
  }
  shareButton.disabled = true; statusEl.textContent = 'Готовим карточку груши…';
  try {
    const response = await fetch(`${WORKER_URL}/api/prepare`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ flavor: 'pear', initData: tg.initData })
    });
    const data = await response.json();
    if (!response.ok || !data.ok || !data.id) throw new Error(data.error || 'Ошибка подготовки карточки');
    preparedMessageId = data.id;
    shareButton.textContent = 'ОТПРАВИТЬ В TELEGRAM';
    statusEl.textContent = 'Карточка готова. Нажми «Отправить в Telegram».';
  } catch (error) {
    statusEl.textContent = `Не получилось подготовить карточку: ${error.message}`;
  } finally { shareButton.disabled = false; }
}
spinButton.addEventListener('click', spin);
document.getElementById('againButton').addEventListener('click', spin);
document.getElementById('shareButton').addEventListener('click', shareResult);
const tg = window.Telegram?.WebApp;
if (tg) { tg.ready(); tg.expand(); tg.setHeaderColor?.('#10251f'); tg.setBackgroundColor?.('#10251f'); }
drawWheel();
