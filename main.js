(() => {
  'use strict';

  const SHOP = window.SHOP;
  if (!SHOP) return;

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduceMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------ sheet */
  const sheet = $('sheet');
  const closeBtn = $('sheetClose');
  const cover = $('sheetCover');
  const meta = $('sheetMeta');
  const title = $('sheetTitle');
  const sub = $('sheetSub');
  const blurb = $('sheetBlurb');
  const includes = $('sheetIncludes');
  const includesSummary = $('sheetIncludesSummary');
  const includesList = $('sheetIncludesList');
  const price = $('sheetPrice');
  const pay = $('sheetPay');
  const payBtn = $('payBtn');
  const copyBtn = $('copyBtn');
  const steps = $('sheetSteps');
  const paidBtn = $('paidBtn');
  const download = $('sheetDownload');
  const dlBtn = $('dlBtn');
  const dlMeta = $('dlMeta');
  const copyStatus = $('copyStatus');

  let currentId = null;
  if (!sheet || !SHOP.items) return;

  function setHash(hash) {
    try {
      history.replaceState(null, '', hash);
    } catch (e) { /* file:// or sandboxed preview */ }
  }

  function openItem(id) {
    const it = SHOP.items[id];
    if (!it) return;
    currentId = id;

    meta.textContent = it.meta;
    title.textContent = it.title;
    sub.textContent = it.subtitle || '';
    sub.hidden = !it.subtitle;
    blurb.textContent = it.blurb;
    cover.src = it.cover;
    cover.alt = 'Cover of ' + it.title + (it.subtitle ? ': ' + it.subtitle : '');

    /* price */
    price.textContent = '';
    const nowEl = document.createElement('span');
    nowEl.className = 'price-now';
    nowEl.textContent = it.priceText;
    price.appendChild(nowEl);
    if (it.type === 'bundle') {
      const wasEl = document.createElement('span');
      wasEl.className = 'price-was';
      wasEl.textContent = it.wasText;
      price.appendChild(wasEl);
      const saveEl = document.createElement('span');
      saveEl.className = 'price-save';
      saveEl.textContent = 'Save ' + it.save + '%';
      price.appendChild(saveEl);
    } else {
      const noteEl = document.createElement('span');
      noteEl.className = 'price-note';
      noteEl.textContent = 'One-time payment · DRM-free EPUB';
      price.appendChild(noteEl);
    }

    /* bundle contents */
    if (it.type === 'bundle' && it.included && it.included.length) {
      includes.hidden = false;
      includes.open = it.included.length <= 6;
      includesSummary.textContent = 'What’s inside — ' + it.included.length + ' ebooks';
      includesList.textContent = '';
      it.included.forEach((t) => {
        const li = document.createElement('li');
        li.textContent = t;
        includesList.appendChild(li);
      });
    } else {
      includes.hidden = true;
      includes.open = false;
      includesList.textContent = '';
    }

    /* pay */
    pay.hidden = false;
    payBtn.href = SHOP.revolut;
    copyBtn.dataset.amount = Number(it.price).toFixed(2);
    copyBtn.textContent = 'Copy amount';
    copyBtn.disabled = false;
    copyStatus.textContent = '';
    steps.innerHTML =
      '1. Pay <strong>' + esc(it.priceText) + '</strong> on Revolut. ' +
      '2. Add <strong>“' + esc(it.title) + '”</strong> and your email to the note. ' +
      '3. Come back here and tap the button below.';

    /* reset reveal state */
    paidBtn.hidden = false;
    download.hidden = true;
    dlBtn.href = it.file;
    dlBtn.setAttribute('download', it.download);
    dlBtn.textContent = it.type === 'bundle' ? 'Download bundle (ZIP)' : 'Download EPUB';
    dlMeta.textContent = it.download + ' · ' + it.sizeText;

    setHash('#' + id);
    if (typeof sheet.showModal === 'function') {
      if (!sheet.open) sheet.showModal();
      else sheet.scrollTop = 0;
    } else {
      sheet.setAttribute('open', '');
    }
    document.body.classList.add('sheet-open');
    const card = sheet.querySelector('.sheet-card');
    if (card) card.scrollTop = 0;
    closeBtn.focus();
  }

  function onClosed() {
    document.body.classList.remove('sheet-open');
    if (currentId && location.hash === '#' + currentId) {
      setHash(location.pathname + location.search);
    }
    currentId = null;
  }

  function closeSheet() {
    if (typeof sheet.close === 'function') sheet.close();
    else { sheet.removeAttribute('open'); onClosed(); }
  }

  sheet.addEventListener('close', onClosed);
  closeBtn.addEventListener('click', closeSheet);
  sheet.addEventListener('click', (e) => {
    if (e.target === sheet) closeSheet();
  });

  /* open triggers */
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest ? e.target.closest('[data-open]') : null;
    if (!trigger) return;
    e.preventDefault();
    openItem(trigger.dataset.open);
  });

  /* copy amount */
  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) { /* fall through */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) {
      return false;
    }
  }

  let copyTimer = null;
  copyBtn.addEventListener('click', async () => {
    const amount = copyBtn.dataset.amount || '';
    const ok = await copyText(amount);
    if (ok) {
      copyBtn.textContent = 'Copied';
      copyStatus.textContent = 'Amount copied: ' + amount;
    } else {
      copyBtn.textContent = 'Copy failed';
      copyStatus.textContent = 'Could not copy. Please type ' + amount + ' into Revolut.';
    }
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copyBtn.textContent = 'Copy amount';
      copyStatus.textContent = '';
    }, 2400);
  });

  /* reveal download */
  paidBtn.addEventListener('click', () => {
    paidBtn.hidden = true;
    download.hidden = false;
    download.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
    dlBtn.focus({ preventScroll: true });
  });

  /* deep links */
  function openFromHash() {
    const h = decodeURIComponent((location.hash || '').slice(1));
    if (h && SHOP.items[h]) openItem(h);
  }
  window.addEventListener('hashchange', () => {
    const h = decodeURIComponent((location.hash || '').slice(1));
    if (h && SHOP.items[h] && h !== currentId) openItem(h);
  });
  openFromHash();

  /* ------------------------------------------------------------ shelf filters */
  const chips = Array.from(document.querySelectorAll('.chip[data-filter]'));
  const seriesEls = Array.from(document.querySelectorAll('.series'));
  function applyFilter(f) {
    chips.forEach((c) => c.setAttribute('aria-pressed', c.dataset.filter === f ? 'true' : 'false'));
    seriesEls.forEach((s) => {
      const show = f === 'all' || s.dataset.series === f;
      if (show) {
        s.removeAttribute('hidden');
        s.classList.add('in');
      } else {
        s.setAttribute('hidden', '');
      }
    });
  }
  chips.forEach((c) => c.addEventListener('click', () => applyFilter(c.dataset.filter)));

  /* ------------------------------------------------------------ reveal on scroll */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reduceMotion()) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }
})();
