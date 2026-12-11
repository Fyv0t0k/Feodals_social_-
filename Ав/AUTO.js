/* ================= КАЛЬКУЛЯТОР ================= */
(function () {
  const price  = document.getElementById('price');
  const down   = document.getElementById('down');
  const rate   = document.getElementById('rate');
  const term   = document.getElementById('term');
  const kasko  = document.getElementById('kasko');

  const outPrice = document.getElementById('priceOut');
  const outDown  = document.getElementById('downOut');
  const outRate  = document.getElementById('rateOut');
  const outTerm  = document.getElementById('termOut');

  const elMonthly  = document.getElementById('monthly');
  const elLoan     = document.getElementById('loanSum');
  const elTotal    = document.getElementById('totalPay');
  const elInterest = document.getElementById('interest');
  const elKasko    = document.getElementById('kaskoSum');
  const elOverpay  = document.getElementById('overpay');
  const elRatio    = document.getElementById('ratioBadge');

  const rub = n => new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 0
  }).format(Math.round(n)) + ' ₽';

  function paint(el) {
    const min = +el.min, max = +el.max, val = +el.value;
    const p = ((val - min) / (max - min)) * 100;
    el.style.setProperty('--fill', p + '%');
  }

  function render() {
    const priceV = +price.value;
    const downV  = +down.value;
    const rateV  = +rate.value;
    const yearsV = +term.value;

    const loan = priceV * (1 - downV / 100);
    const n = yearsV * 12;
    const r = rateV / 100 / 12;

    const monthly = (r === 0) ? loan / n : loan * r / (1 - Math.pow(1 + r, -n));
    const totalPay = monthly * n;
    const interest = totalPay - loan;

    const kaskoSum = kasko.checked ? priceV * 0.05 * yearsV : 0;
    const overpay = interest + kaskoSum;

    outPrice.textContent = rub(priceV);
    outDown.textContent  = downV + ' %';
    outRate.textContent  = rateV.toLocaleString('ru-RU') + ' %';
    outTerm.textContent  = yearsV + (yearsV === 1 ? ' год' : (yearsV < 5 ? ' года' : ' лет'));

    elMonthly.innerHTML = rub(monthly) + '<small>аннуитетный платёж</small>';
    elLoan.textContent     = rub(loan);
    elTotal.textContent    = rub(totalPay);
    elInterest.textContent = rub(interest);
    elKasko.textContent    = kasko.checked ? rub(kaskoSum) : 'не учитывается';
    elOverpay.textContent  = rub(overpay);

    const ratio = loan > 0 ? (overpay / loan) * 100 : 0;
    elRatio.textContent = 'Переплата к сумме кредита: ' + ratio.toFixed(1) + ' %';

    [price, down, rate, term].forEach(paint);
  }

  [price, down, rate, term, kasko].forEach(el => {
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  });

  render();
})();

/* ================= ЧЕК-ЛИСТ ================= */
(function () {
  const boxes = document.querySelectorAll('.check input');
  const bar = document.getElementById('bar');
  const cnt = document.getElementById('cnt');

  function update() {
    const total = boxes.length;
    let done = 0;
    boxes.forEach(b => { if (b.checked) done++; });
    bar.style.width = (done / total * 100) + '%';
    cnt.textContent = done + ' из ' + total;
  }

  boxes.forEach(b => b.addEventListener('change', update));
  update();
})();

/* ================= FAQ-АККОРДЕОН ================= */
document.querySelectorAll('.faq-q').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
    if (!isOpen) item.classList.add('open');
  });
});

/* ================= ПОЯВЛЕНИЕ ПРИ СКРОЛЛЕ ================= */
(function () {
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach(i => i.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  items.forEach(i => io.observe(i));
})();

/* ================= КНОПКА «СКАЧАТЬ ПАМЯТКУ» (.rar из папки) ================= */
(function () {
  const openBtn  = document.getElementById('downloadMemo');
  const modal    = document.getElementById('memoModal');
  const dlBtn    = document.getElementById('memoDownload');
  const printBtn = document.getElementById('memoPrint');
  if (!openBtn || !modal) return;

  /* Имя файла — ровно то, что лежит в папке рядом с кодом.
     Если переименуете архив (например, в pamyatka.rar) — поменяйте здесь. */
  const RAR_NAME = 'памятка.rar';

  function openModal() {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  openBtn.addEventListener('click', openModal);
  modal.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', closeModal));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  /* Скачивание готового .rar из папки с проектом */
  dlBtn.addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = RAR_NAME;          // относительный путь → файл лежит рядом с index.html
    a.download = RAR_NAME;      // имя, под которым сохранится
    document.body.appendChild(a);
    a.click();
    a.remove();
  });

  /* Печать / PDF — небольшой текстовый превью, чтобы можно было распечатать памятку
     даже не открывая архив. Используется только как «читалка». */
  const MEMO_TXT = [
    'АВТОКРЕДИТ БЕЗ ПЕРЕПЛАТ',
    'Памятка заёмщику — 8 правил перед подписанием договора',
    '',
    '─────────────────────────────────────────────',
    '',
    '1. Платёж по кредиту не больше 30 % дохода семьи.',
    '2. Первоначальный взнос — не меньше 20 % стоимости авто.',
    '3. Сравнивайте 3–5 банков по ПСК, а не по рекламной',
    '   ставке «от».',
    '4. Считайте переплату за весь срок, а не размер',
    '   ежемесячного платежа.',
    '5. КАСКО обязательно, пока машина в залоге.',
    '   Остальные страховки — добровольные.',
    '6. Проверьте все комиссии и условия досрочного',
    '   погашения (штрафов быть не должно).',
    '7. Читайте договор до подписания, включая мелкий шрифт.',
    '8. Настройте автоплатёж с запасом 2–3 дня.',
    '',
    '─────────────────────────────────────────────',
    'Формула аннуитетного платежа:',
    '',
    '  P = S × r / (1 − (1 + r)^(−n))',
    '',
    '  Переплата = P × n − S',
    ''
  ].join('\n');

  printBtn.addEventListener('click', () => {
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(
      '<!DOCTYPE html><html lang="ru"><head><meta charset="UTF-8">' +
      '<title>Памятка: автокредит без переплат</title>' +
      '<style>' +
      'body{margin:0;padding:24px;background:#fff;color:#0b1220;' +
      'font-family:ui-monospace,Consolas,"Liberation Mono",monospace;}' +
      'pre{margin:0 auto;max-width:640px;padding:24px;border:1px solid #cbd5e1;' +
      'border-radius:10px;background:#f8fafc;font-size:14px;line-height:1.55;' +
      'white-space:pre-wrap;word-wrap:break-word;}' +
      '@media print{body{padding:0}pre{border:none;background:#fff;}}' +
      '</style></head><body><pre>' +
      MEMO_TXT.replace(/[&<>]/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;' }[ch])) +
      '</pre></body></html>'
    );
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 350);
  });
})();

/* ============================================================
   МЕСТО ДЛЯ ВАШЕГО СКРИПТА
   (пишите свой код ниже — он не пересекается с кодом выше)
   ============================================================ */





/* ============================================================
   КОНЕЦ МЕСТА ДЛЯ ВАШЕГО СКРИПТА
   ============================================================ */