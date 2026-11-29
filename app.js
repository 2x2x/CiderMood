const flavors = [
  { key: 'cherry', name: 'Вишня', title: 'Вишнёвый сидр', emoji: '🍒', color: '#d94c58', text: 'Яркий, заметный и с характером. Сегодня ты умеешь превратить обычный день в маленькое событие.' },
  { key: 'mango', name: 'Манго', title: 'Манговый сидр', emoji: '🥭', color: '#f2a33b', text: 'Солнечный оптимист. Даже если вокруг понедельник, внутри у тебя уже отпуск.' },
  { key: 'watermelon', name: 'Арбуз', title: 'Арбузный сидр', emoji: '🍉', color: '#e96b75', text: 'Лёгкий на подъём и душа компании. Там, где ты, всегда немного лето.' },
  { key: 'pineapple', name: 'Ананас', title: 'Ананасовый сидр', emoji: '🍍', color: '#e8bf3f', text: 'Снаружи колючий, внутри золотой. Не всем открываешься сразу, зато свои знают цену.' },
  { key: 'pear', name: 'Груша', title: 'Грушевый сидр', emoji: '🍐', color: '#a9bd59', text: 'Спокойствие, уют и здравый смысл. Сегодня ты — тот самый человек, рядом с которым хорошо.' },
  { key: 'apple', name: 'Яблоко', title: 'Яблочный сидр', emoji: '🍎', color: '#c94345', text: 'Классика, которая не надоедает. Надёжный, бодрый и всегда в нужный момент.' },
  { key: 'strawberry', name: 'Клубника', title: 'Клубничный сидр', emoji: '🍓', color: '#e65c78', text: 'Немного романтики, немного озорства. Сегодня ты умеешь нравиться без лишних усилий.' },
  { key: 'banana', name: 'Банан', title: 'Банановый сидр', emoji: '🍌', color: '#e8d04c', text: 'Главный генератор хорошего настроения. Не усложняй — иногда лучший план просто улыбнуться.' },
  { key: 'lemon', name: 'Лимон', title: 'Лимонный сидр', emoji: '🍋', color: '#c6c94b', text: 'Бодрый и с искрой. Ты умеешь встряхнуть компанию и добавить перчинки в любой разговор.' },
  { key: 'orange', name: 'Апельсин', title: 'Апельсиновый сидр', emoji: '🍊', color: '#ed8738', text: 'Энергия на максимуме. Сегодня хочется движения, новых идей и побольше ярких впечатлений.' },
  { key: 'grapes', name: 'Виноград', title: 'Виноградный сидр', emoji: '🍇', color: '#8663ae', text: 'Ценитель красивых моментов. Ты знаешь толк в атмосфере, деталях и хорошей компании.' },
  { key: 'lime', name: 'Лайм', title: 'Лаймовый сидр', emoji: '🍈', color: '#86b95a', text: 'Свежий взгляд и независимый характер. Ты не боишься идти своим маршрутом.' },
  { key: 'blueberry', name: 'Черника', title: 'Черничный сидр', emoji: '🫐', color: '#657eb5', text: 'Загадочный интеллектуал. Сначала наблюдаешь, потом выдаёшь самое меткое замечание вечера.' },
  { key: 'raspberry', name: 'Малина', title: 'Малиновый сидр', emoji: '🍓', color: '#c94d83', text: 'Яркий, эмоциональный и настоящий. С тобой точно не бывает пресно.' },
  { key: 'green-apple', name: 'Зелёное яблоко', title: 'Сидр из зелёного яблока', emoji: '🍏', color: '#6ca85b', text: 'Свежесть, драйв и лёгкая дерзость. Сегодня ты готов начать что-то совершенно новое.' }
];

const canvas = document.getElementById('wheel');
const ctx = canvas.getContext('2d');
const spinButton = document.getElementById('spinButton');
const resultPanel = document.getElementById('result');
const statusEl = document.getElementById('status');
const shareButton = document.getElementById('shareButton');
const TAU = Math.PI * 2;
const slice = TAU / flavors.length;
const WORKER_URL = 'https://cidermood-share.serejasokolov.workers.dev';

let rotation = 0;
let spinning = false;
let lastResult = null;
let preparedMessageId = null;
let preparingPromise = null;
let prepareError = null;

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

function setShareState() {
  if (!lastResult) return;
  const tg = window.Telegram?.WebApp;
  if (!tg?.initData || typeof tg.shareMessage !== 'function') {
    shareButton.disabled = false;
    shareButton.textContent = 'ПОДЕЛИТЬСЯ РЕЗУЛЬТАТОМ';
    return;
  }
  if (preparedMessageId) {
    shareButton.disabled = false;
    shareButton.textContent = 'ПОДЕЛИТЬСЯ РЕЗУЛЬТАТОМ';
  } else if (preparingPromise) {
    shareButton.disabled = true;
    shareButton.textContent = 'ГОТОВИМ КАРТОЧКУ…';
  } else {
    shareButton.disabled = false;
    shareButton.textContent = 'ПОВТОРИТЬ ПОДГОТОВКУ';
  }
}

async function prepareShareMessage(flavor) {
  const tg = window.Telegram?.WebApp;
  if (!tg?.initData || typeof tg.shareMessage !== 'function') return null;

  const response = await fetch(`${WORKER_URL}/api/prepare`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ flavor: flavor.key, initData: tg.initData })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.ok || !data.id) {
    throw new Error(data.error || `Ошибка подготовки (${response.status})`);
  }
  return data.id;
}

function spin() {
  if (spinning) return;

  spinning = true;
  spinButton.disabled = true;
  resultPanel.classList.add('hidden');
  statusEl.textContent = 'Колесо выбирает твой вкус…';

  const chosen = Math.floor(Math.random() * flavors.length);
  const selectedFlavor = flavors[chosen];

  // Подготовка сообщения начинается во время вращения колеса.
  // Поэтому после появления результата пользователю останется одно нажатие.
  preparedMessageId = null;
  prepareError = null;
  preparingPromise = prepareShareMessage(selectedFlavor)
    .then((id) => {
      preparedMessageId = id;
      return id;
    })
    .catch((error) => {
      prepareError = error;
      return null;
    })
    .finally(() => {
      preparingPromise = null;
      if (lastResult === selectedFlavor) {
        setShareState();
        if (preparedMessageId) {
          statusEl.textContent = 'Карточка готова — нажми «Поделиться результатом».';
        } else if (prepareError) {
          statusEl.textContent = `Не удалось подготовить карточку: ${prepareError.message}`;
        }
      }
    });

  const current = ((rotation % TAU) + TAU) % TAU;
  const targetAngle = -((chosen + 0.5) * slice);
  const delta = (6 + Math.floor(Math.random() * 3)) * TAU + targetAngle - current;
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
  setShareState();
  resultPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function shareResult() {
  if (!lastResult) return;

  const tg = window.Telegram?.WebApp;
  if (tg?.initData && typeof tg.shareMessage === 'function') {
    if (!preparedMessageId) {
      statusEl.textContent = prepareError
        ? `Не удалось подготовить карточку: ${prepareError.message}. Нажми ещё раз для повтора.`
        : 'Карточка ещё готовится. Подожди немного.';
      if (prepareError) {
        const flavor = lastResult;
        preparingPromise = prepareShareMessage(flavor)
          .then((id) => { preparedMessageId = id; return id; })
          .catch((error) => { prepareError = error; return null; })
          .finally(() => {
            preparingPromise = null;
            setShareState();
            statusEl.textContent = preparedMessageId
              ? 'Карточка готова — нажми «Поделиться результатом».'
              : `Не удалось подготовить карточку: ${prepareError?.message || 'неизвестная ошибка'}`;
          });
        setShareState();
      }
      return;
    }

    // Вызов происходит непосредственно внутри пользовательского клика.
    tg.shareMessage(preparedMessageId, (sent) => {
      if (sent) statusEl.textContent = 'Карточка отправлена 🍏';
      else statusEl.textContent = 'Отправка отменена или не удалась.';
    });
    return;
  }

  const text = `Сегодня я — ${lastResult.title} ${lastResult.emoji}!\n${lastResult.text}\nА какой ты сегодня сидр?`;
  const url = `https://t.me/share/url?url=${encodeURIComponent(location.href)}&text=${encodeURIComponent(text)}`;
  window.open(url, '_blank', 'noopener');
}

spinButton.addEventListener('click', spin);
document.getElementById('againButton').addEventListener('click', spin);
shareButton.addEventListener('click', shareResult);

const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
  tg.setHeaderColor?.('#10251f');
  tg.setBackgroundColor?.('#10251f');
}
drawWheel();
