/**
 * Rowanto VS6 CleanMaster Pro 2027 — Landing Page Interactions
 * Inspired by high-conversion direct-response architecture (d11.rexin.vn)
 */

(function () {
  'use strict';

  // =========================================================================
  // CẤU HÌNH HỆ THỐNG (PIXEL + GOOGLE SHEET 7 CỘT + TELEGRAM BOT)
  // Nhấn F2 trên Desktop hoặc chạm 5 lần logo ROWANTO ở chân trang để chỉnh nhanh
  // =========================================================================
  const DEFAULT_CONFIG = {
    HOTLINE: '0899715513',
    GOOGLE_SHEET_WEBAPP_URL: 'https://script.google.com/macros/s/AKfycby2Bq2Ausj2vDkS9f6MyuNKO4jblCh-cy4x0-2JmntAE7S8eu2s_ibT5Pl4QAcZqV0/exec',
    TELEGRAM_BOT_TOKEN: '8947219302:AAFAFKlSny3vr99dtVGKUlE5iu60eplNliA',
    TELEGRAM_CHAT_ID: '-5440398762',
    FB_PIXEL_ID: '1857225695564186'
  };

  const SHOP_CONFIG = {
    HOTLINE: localStorage.getItem('vs6_hotline') || DEFAULT_CONFIG.HOTLINE,
    GOOGLE_SHEET_WEBAPP_URL: localStorage.getItem('vs6_sheet_url') || DEFAULT_CONFIG.GOOGLE_SHEET_WEBAPP_URL,
    TELEGRAM_BOT_TOKEN: localStorage.getItem('vs6_tg_token') || DEFAULT_CONFIG.TELEGRAM_BOT_TOKEN,
    TELEGRAM_CHAT_ID: localStorage.getItem('vs6_tg_chat') || DEFAULT_CONFIG.TELEGRAM_CHAT_ID,
    FB_PIXEL_ID: localStorage.getItem('vs6_fb_pixel_id') || DEFAULT_CONFIG.FB_PIXEL_ID
  };

  // Đồng bộ Hotline
  (function syncHotline() {
    const links = [document.getElementById('footer-hotline'), document.getElementById('sticky-hotline')];
    links.forEach((el) => {
      if (el) el.href = 'tel:' + SHOP_CONFIG.HOTLINE;
    });
  })();

  // 0A. Tự động lấy IP thật của khách hàng
  let clientIP = 'Đang lấy IP...';
  (function fetchClientIP() {
    fetch('https://api.ipify.org?format=json')
      .then((r) => r.json())
      .then((d) => {
        if (d && d.ip) clientIP = d.ip;
      })
      .catch(() => {
        fetch('https://ipapi.co/json/')
          .then((r) => r.json())
          .then((d) => {
            if (d && d.ip) clientIP = d.ip;
          })
          .catch(() => {
            clientIP = 'Không xác định';
          });
      });
  })();

  // 0B. Tự động bắt nguồn Ladipage, nguồn Video QC & Tên quảng cáo (UTM Facebook/TikTok Ads)
  const ADS_TRACKING = (function captureAdsTracking() {
    const storageKey = 'vs6_ads_tracking_v1';
    let stored = {};
    try {
      stored = JSON.parse(sessionStorage.getItem(storageKey) || '{}') || {};
    } catch (e) {}

    const qp = new URLSearchParams(window.location.search);
    const pick = (keys) => {
      for (const k of keys) {
        const v = qp.get(k);
        if (v && v.trim()) return v.trim();
      }
      return '';
    };

    const host = window.location.hostname || 'vs6.rowanto.online';
    const utmSource = pick(['ladipage', 'ladi_source', 'nguon_ladi', 'utm_source', 'source']);
    const hasFbclid = qp.has('fbclid');
    const hasTtclid = qp.has('ttclid');
    const detectedChannel = utmSource || (hasFbclid ? 'Facebook Ads' : hasTtclid ? 'TikTok Ads' : '');
    const landingCurrent = detectedChannel ? `${host} (${detectedChannel})` : host;

    const videoParam = pick(['video', 'nguon_video', 'video_source', 'video_url', 'vid', 'utm_term', 'utm_medium']);
    const adNameParam = pick(['ad_name', 'ten_quang_cao', 'ten_qc', 'ad', 'adname', 'utm_content', 'utm_campaign']);

    const result = {
      landingSource: detectedChannel ? landingCurrent : stored.landingSource || landingCurrent,
      videoSource: videoParam || stored.videoSource || 'Chưa gắn tham số video',
      adName: adNameParam || stored.adName || 'Chưa gắn tham số tên QC'
    };

    try {
      sessionStorage.setItem(storageKey, JSON.stringify(result));
    } catch (e) {}
    return result;
  })();

  function trackPixelEvent(eventName, params) {
    try {
      if (typeof window.fbq === 'function') {
        window.fbq('track', eventName, params || {});
      }
    } catch (err) {}
  }

  // -------------------------------------------------------------------------
  // 1. LIVE COUNTDOWN TIMER (HH : MM : SS)
  // -------------------------------------------------------------------------
  const countdownEl = document.getElementById('countdown-display');
  const STORAGE_KEY = 'vs6_promo_end_ts';
  const DEFAULT_DURATION_MS = (2 * 3600 + 47 * 60 + 59) * 1000;

  let endTime = Number(sessionStorage.getItem(STORAGE_KEY));
  if (!endTime || endTime <= Date.now()) {
    endTime = Date.now() + DEFAULT_DURATION_MS;
    sessionStorage.setItem(STORAGE_KEY, String(endTime));
  }

  function renderCountdown() {
    if (!countdownEl) return;
    let remaining = Math.max(0, Math.floor((endTime - Date.now()) / 1000));
    if (remaining === 0) {
      endTime = Date.now() + DEFAULT_DURATION_MS;
      sessionStorage.setItem(STORAGE_KEY, String(endTime));
      remaining = Math.floor(DEFAULT_DURATION_MS / 1000);
    }
    const hrs = String(Math.floor(remaining / 3600)).padStart(2, '0');
    const mins = String(Math.floor((remaining % 3600) / 60)).padStart(2, '0');
    const secs = String(remaining % 60).padStart(2, '0');
    countdownEl.textContent = `${hrs} : ${mins} : ${secs}`;
  }
  renderCountdown();
  setInterval(renderCountdown, 1000);

  // -------------------------------------------------------------------------
  // 2. PINNED STOCK BAR & HEADER SPACER SYNC
  // -------------------------------------------------------------------------
  const topStack = document.getElementById('top-fixed-stack');
  const headerSpacer = document.getElementById('top-header-spacer');
  const pinnedStockBar = document.getElementById('pinned-stock-bar');
  const heroStockBox = document.getElementById('promo-stock-box');

  function syncSpacerHeight() {
    if (topStack && headerSpacer) {
      headerSpacer.style.height = `${topStack.offsetHeight}px`;
    }
  }

  if (heroStockBox && pinnedStockBar && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const scrolledPastHero = !entry.isIntersecting && entry.boundingClientRect.top < 0;
        if (scrolledPastHero) {
          pinnedStockBar.classList.remove('hidden');
        } else {
          pinnedStockBar.classList.add('hidden');
        }
        syncSpacerHeight();
      },
      { threshold: 0 }
    );
    observer.observe(heroStockBox);
  }
  window.addEventListener('resize', syncSpacerHeight);
  syncSpacerHeight();

  // -------------------------------------------------------------------------
  // 3. DYNAMIC STOCK SCARCITY COUNTER
  // -------------------------------------------------------------------------
  const stockSequence = [7, 6, 5, 4, 3, 2];
  let stockIndex = 0;
  const maxStock = 9;

  const stockPills = document.querySelectorAll('.stock-count-pill');
  const stockBars = document.querySelectorAll('.stock-progress-bar');
  const stockStatusText = document.getElementById('stock-status-text');

  function updateStockUI(count) {
    stockPills.forEach((el) => {
      el.textContent = String(count);
    });
    const pct = Math.max(15, Math.round((count / maxStock) * 100));
    stockBars.forEach((bar) => {
      bar.style.width = `${pct}%`;
    });
    if (stockStatusText) {
      if (count <= 3) {
        stockStatusText.textContent = 'Sắp hết suất ưu đãi cuối cùng trong ngày!';
      } else if (count <= 5) {
        stockStatusText.textContent = 'Nhiều khách đang giữ suất bản VS6 Pro...';
      } else {
        stockStatusText.textContent = 'Đang có khách hàng đặt giữ suất ưu đãi...';
      }
    }
  }

  updateStockUI(stockSequence[0]);

  function scheduleStockDecrement() {
    if (stockIndex >= stockSequence.length - 1) return;
    const delayMs = 16000 + stockIndex * 7000;
    setTimeout(() => {
      stockIndex += 1;
      updateStockUI(stockSequence[stockIndex]);
      scheduleStockDecrement();
    }, delayMs);
  }
  scheduleStockDecrement();

  // -------------------------------------------------------------------------
  // 4. PACKAGE QUICK-SELECT BUTTONS (Auto-check radio & scroll to form)
  // -------------------------------------------------------------------------
  const packageTriggerLinks = document.querySelectorAll('[data-select-package]');
  packageTriggerLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const key = link.getAttribute('data-select-package');
      const radio = document.querySelector(`input[name="package"][data-pkg-key="${key}"]`);
      const card = document.getElementById(`pkg-card-${key}`);
      if (radio) {
        radio.checked = true;
      }
      if (card) {
        card.classList.remove('flash-highlight');
        void card.offsetWidth;
        card.classList.add('flash-highlight');
      }
      trackPixelEvent('InitiateCheckout', {
        content_name: 'Rowanto VS6 CleanMaster Pro 2027',
        source: key || 'cta'
      });
    });
  });

  // -------------------------------------------------------------------------
  // 5. LIVE ORDER NOTIFICATION TOAST (Pauses when user is in order section)
  // -------------------------------------------------------------------------
  const toastWrap = document.getElementById('live-order-toast');
  const toastText = document.getElementById('live-order-text');
  const orderSection = document.getElementById('order-section');

  const recentOrders = [
    { name: 'Chị Thu Hà', city: 'Hà Nội', item: '1 Bộ VS6 Pro (2.350K) + Dock Sạc' },
    { name: 'Anh Minh Tuấn', city: 'TP.HCM', item: '1 Bộ VS6 Pro (Bản Hút + Lau 9 món)' },
    { name: 'Chị Ngọc Lan', city: 'Đà Nẵng', item: '1 Bộ VS6 Pro (2.350K) • Kiểm tra nhận hàng' },
    { name: 'Anh Quốc Bảo', city: 'Hải Phòng', item: '1 Bộ VS6 Eco (2.250K) tiêu chuẩn' },
    { name: 'Chị Phương Thảo', city: 'Bình Dương', item: '1 Bộ VS6 Pro Full 9 phụ kiện' },
    { name: 'Anh Hoàng Nam', city: 'Cần Thơ', item: '1 Bộ VS6 Pro (2.350K) + Đầu lau sàn' }
  ];

  let isOrderSectionVisible = false;
  if (orderSection && 'IntersectionObserver' in window) {
    const orderObs = new IntersectionObserver(
      (entries) => {
        isOrderSectionVisible = entries[0].isIntersecting;
        if (isOrderSectionVisible && toastWrap) {
          toastWrap.classList.add('hidden');
        }
      },
      { threshold: 0.15 }
    );
    orderObs.observe(orderSection);
  }

  let toastIdx = 0;
  function showNextOrderToast() {
    if (!toastWrap || !toastText) return;
    const isLixiOpen = lixiModal && !lixiModal.classList.contains('hidden');
    if (isOrderSectionVisible || isLixiOpen) {
      setTimeout(showNextOrderToast, 8000);
      return;
    }
    const order = recentOrders[toastIdx % recentOrders.length];
    toastIdx += 1;

    toastText.innerHTML = `<strong class="text-white">${order.name} (${order.city})</strong> vừa đặt <strong class="text-cyan-300">${order.item}</strong>`;
    toastWrap.classList.remove('hidden', 'toast-enter');
    void toastWrap.offsetWidth;
    toastWrap.classList.add('toast-enter');

    setTimeout(() => {
      toastWrap.classList.add('hidden');
    }, 4500);

    setTimeout(showNextOrderToast, 13000);
  }
  setTimeout(showNextOrderToast, 6500);

  // -------------------------------------------------------------------------
  // 6. IMAGE LIGHTBOX ZOOM MODAL
  // -------------------------------------------------------------------------
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  function openLightbox(src, alt, caption) {
    if (!lightboxModal || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    if (lightboxCaption) {
      lightboxCaption.textContent = caption || alt || '';
    }
    lightboxModal.classList.remove('hidden');
    lightboxModal.classList.add('flex');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightboxModal) return;
    lightboxModal.classList.add('hidden');
    lightboxModal.classList.remove('flex');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.zoomable').forEach((img) => {
    img.addEventListener('click', () => {
      openLightbox(
        img.getAttribute('src'),
        img.getAttribute('alt'),
        img.getAttribute('data-zoom-caption')
      );
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxModal) {
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) closeLightbox();
    });
  }

  // -------------------------------------------------------------------------
  // 7. ORDER FORM VALIDATION & SUBMISSION
  // -------------------------------------------------------------------------
  const form = document.getElementById('vs6-order-form');
  const nameInput = document.getElementById('customer-name');
  const phoneInput = document.getElementById('customer-phone');
  const addressInput = document.getElementById('customer-address');
  const noteInput = document.getElementById('customer-note');
  const formError = document.getElementById('form-error');
  const submitBtn = document.getElementById('submit-order-btn');

  const successModal = document.getElementById('success-modal');
  const successSummary = document.getElementById('success-summary');
  const successClose = document.getElementById('success-close');

  // Filter non-digit characters in phone input (allow leading +)
  if (phoneInput) {
    phoneInput.addEventListener('input', () => {
      phoneInput.value = phoneInput.value.replace(/(?!^\+)[^\d]/g, '').slice(0, 12);
    });
  }

  function showFormError(msg) {
    if (!formError) return;
    formError.textContent = msg;
    formError.classList.remove('hidden');
  }

  function clearFormError() {
    if (!formError) return;
    formError.textContent = '';
    formError.classList.add('hidden');
  }

  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function openSuccessModal(payload) {
    if (!successModal || !successSummary) return;
    const orderCode = 'VS6-' + String(Math.floor(1000 + Math.random() * 9000));
    successSummary.innerHTML = `
      <p><strong>Mã đơn hàng:</strong> <span class="text-sky-600 font-black">${orderCode}</span></p>
      <p><strong>Phiên bản:</strong> ${escapeHTML(payload.package)}</p>
      ${payload.lixiReward ? `<p><strong>Ưu đãi Lì Xì:</strong> <span class="text-rose-600 font-black">${escapeHTML(payload.lixiReward)} (${escapeHTML(payload.lixiCode)})</span></p>` : ''}
      <p><strong>Khách hàng:</strong> ${escapeHTML(payload.name)}</p>
      <p><strong>Số điện thoại:</strong> ${escapeHTML(payload.phone)}</p>
      <p><strong>Địa chỉ:</strong> ${escapeHTML(payload.address)}</p>
      ${payload.note ? `<p><strong>Ghi chú:</strong> ${escapeHTML(payload.note)}</p>` : ''}
    `;
    successModal.classList.remove('hidden');
    successModal.classList.add('flex');
    document.body.style.overflow = 'hidden';
  }

  function closeSuccessModal() {
    if (!successModal) return;
    successModal.classList.add('hidden');
    successModal.classList.remove('flex');
    document.body.style.overflow = '';
  }

  if (successClose) successClose.addEventListener('click', closeSuccessModal);
  if (successModal) {
    successModal.addEventListener('click', (e) => {
      if (e.target === successModal) closeSuccessModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeSuccessModal();
      closeLixiModal();
    }
  });

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearFormError();

      const selectedPkg = form.querySelector('input[name="package"]:checked');
      const name = (nameInput?.value || '').trim();
      const phone = (phoneInput?.value || '').trim();
      const address = (addressInput?.value || '').trim();
      const note = (noteInput?.value || '').trim();

      const vnPhoneRegex = /^(\+84|0)(9|8|7|5|3)[0-9]{8}$/;

      if (name.length < 2) {
        showFormError('Vui lòng nhập họ và tên người nhận.');
        nameInput?.focus();
        return;
      }
      if (!vnPhoneRegex.test(phone)) {
        showFormError('Số điện thoại chưa đúng định dạng Việt Nam (10 số bắt đầu bằng 03, 05, 07, 08, 09).');
        phoneInput?.focus();
        return;
      }
      if (address.length < 5) {
        showFormError('Vui lòng nhập đầy đủ địa chỉ giao hàng.');
        addressInput?.focus();
        return;
      }

      const pkgKey = selectedPkg ? selectedPkg.getAttribute('data-pkg-key') : 'pro';
      let orderValue = pkgKey === 'eco' ? 2250000 : pkgKey === 'consult' ? 0 : 2350000;
      if (orderValue > 0 && activeLixiPrize && activeLixiPrize.discount > 0) {
        orderValue = Math.max(0, orderValue - activeLixiPrize.discount);
      }

      const basePackageLabel = selectedPkg ? selectedPkg.value : 'VS6 PRO: 2.350.000đ';
      const productVal = activeLixiPrize
        ? `${basePackageLabel} | Lì Xì: ${activeLixiPrize.fullLabel} (${activeLixiPrize.code})${orderValue > 0 ? ` => Thực thu: ${formatVND(orderValue)}` : ''}`
        : basePackageLabel;

      const orderTime = new Date().toLocaleString('vi-VN', { hour12: false });
      const fullNote = [
        `Ghi chú KH: ${note || 'Không có'}`,
        activeLixiPrize ? `Ưu đãi Lì Xì: ${activeLixiPrize.fullLabel} (${activeLixiPrize.code})` : 'Ưu đãi Lì Xì: Chưa mở',
        `Nguồn ladipage: ${ADS_TRACKING.landingSource}`,
        `Nguồn video QC: ${ADS_TRACKING.videoSource}`,
        `Tên quảng cáo: ${ADS_TRACKING.adName}`
      ].join('\n');

      const payload = {
        time: orderTime,
        product: productVal,
        package: productVal,
        orderValue,
        lixiReward: activeLixiPrize ? activeLixiPrize.fullLabel : '',
        lixiCode: activeLixiPrize ? activeLixiPrize.code : '',
        name,
        phone,
        address,
        note,
        fullNote,
        ip: clientIP,
        submittedAt: new Date().toISOString(),
        pageUrl: window.location.href
      };

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = '⏳ ĐANG GỬI ĐƠN HÀNG...';
      }

      // Lưu dự phòng LocalStorage
      try {
        const saved = JSON.parse(localStorage.getItem('vs6_orders') || '[]');
        saved.unshift(payload);
        localStorage.setItem('vs6_orders', JSON.stringify(saved.slice(0, 30)));
      } catch (storageErr) {}

      const pendingRequests = [];

      // A. Bắn thông báo Telegram tức thì
      try {
        if (
          SHOP_CONFIG.TELEGRAM_BOT_TOKEN &&
          SHOP_CONFIG.TELEGRAM_CHAT_ID &&
          !SHOP_CONFIG.TELEGRAM_BOT_TOKEN.startsWith('YOUR_') &&
          !SHOP_CONFIG.TELEGRAM_CHAT_ID.startsWith('YOUR_')
        ) {
          const escTg = (s) =>
            String(s || '')
              .replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;');
          const tgText =
            `🔔 <b>ĐƠN HÀNG MỚI - ROWANTO VS6 CLEANMASTER PRO 2027</b>\n` +
            `━━━━━━━━━━━━━━━━━━━━\n` +
            `👤 <b>Khách hàng:</b> ${escTg(name)}\n` +
            `📞 <b>Số điện thoại:</b> ${escTg(phone)}\n` +
            `📦 <b>Sản phẩm &amp; Giá:</b> ${escTg(productVal)}\n` +
            (activeLixiPrize
              ? `🧧 <b>Lì Xì áp dụng:</b> ${escTg(activeLixiPrize.fullLabel)} (${escTg(activeLixiPrize.code)})\n`
              : '') +
            `🏠 <b>Địa chỉ nhận hàng:</b> ${escTg(address)}\n` +
            `📝 <b>Ghi chú:</b>\n${escTg(fullNote)}\n` +
            `🌐 <b>IP đơn hàng:</b> ${escTg(clientIP)}\n` +
            `⏰ <b>Thời gian đặt:</b> ${escTg(orderTime)}\n` +
            `━━━━━━━━━━━━━━━━━━━━\n` +
            `⚡ <i>Gọi xác nhận và chốt đơn ngay!</i>`;

          const tgPromise = fetch(`https://api.telegram.org/bot${SHOP_CONFIG.TELEGRAM_BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            keepalive: true,
            body: JSON.stringify({
              chat_id: SHOP_CONFIG.TELEGRAM_CHAT_ID,
              text: tgText,
              parse_mode: 'HTML'
            })
          }).catch((err) => console.warn('Telegram error:', err));
          pendingRequests.push(tgPromise);
        }
      } catch (tgErr) {}

      // B. Đổ đơn 7 cột về Google Sheet (time, name, phone, address, product, note, ip)
      if (SHOP_CONFIG.GOOGLE_SHEET_WEBAPP_URL && SHOP_CONFIG.GOOGLE_SHEET_WEBAPP_URL.startsWith('http')) {
        const params = new URLSearchParams();
        params.append('time', orderTime);
        params.append('name', name);
        params.append('phone', phone);
        params.append('address', address);
        params.append('product', productVal);
        params.append('note', fullNote);
        params.append('ip', clientIP);

        const sheetPromise = fetch(SHOP_CONFIG.GOOGLE_SHEET_WEBAPP_URL, {
          method: 'POST',
          body: params,
          mode: 'no-cors',
          keepalive: true
        }).catch(() => {
          try {
            if (navigator.sendBeacon) navigator.sendBeacon(SHOP_CONFIG.GOOGLE_SHEET_WEBAPP_URL, params);
          } catch (beaconErr) {}
        });
        pendingRequests.push(sheetPromise);
      }

      // C. Bắn sự kiện chuyển đổi Facebook Pixel (CompleteRegistration + Lead)
      trackPixelEvent('CompleteRegistration', {
        content_name: productVal,
        currency: 'VND',
        value: orderValue || 2350000,
        status: true
      });
      trackPixelEvent('Lead', {
        content_name: productVal,
        currency: 'VND',
        value: orderValue || 2350000
      });

      // D. Đợi Google Sheet & Telegram gửi xong (tối đa 4.5s) rồi hiện Popup xác nhận
      try {
        await Promise.race([
          Promise.allSettled(pendingRequests),
          new Promise((resolve) => setTimeout(resolve, 4500))
        ]);
      } catch (waitErr) {}

      openSuccessModal(payload);
      form.reset();
      const defaultRadio = form.querySelector('input[data-pkg-key="pro"]');
      if (defaultRadio) defaultRadio.checked = true;

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'HOÀN TẤT ĐẶT HÀNG NGAY →';
      }
      syncDynamicCTAPrices();
    });
  }

  // -------------------------------------------------------------------------
  // 8. LUCKY RED ENVELOPE (LÌ XÌ) POPUP — TRIGGERS AFTER 6 SECONDS
  // -------------------------------------------------------------------------
  const LIXI_TRIGGER_DELAY_MS = 6000;
  const LIXI_WIN_STORAGE_KEY = 'vs6_lixi_claimed_prize';
  const LIXI_DISMISSED_KEY = 'vs6_lixi_dismissed';

  // 6 giải thưởng: Freeship, 30K, 50K, 80K, 100K, 200K
  // Tỷ lệ trọng số: Giảm trực tiếp 100K chiếm 90%, 10% còn lại chia cho 5 giải khác (ưu tiên Freeship)
  const LIXI_PRIZES = [
    {
      id: 'freeship',
      shortLabel: 'FREESHIP',
      title: 'MIỄN PHÍ SHIP 0Đ',
      fullLabel: 'Freeship Toàn Quốc 0đ',
      desc: 'Miễn 100% phí giao hàng tận nhà trên toàn quốc khi đặt mua Rowanto VS6 hôm nay.',
      code: 'VS6FREESHIP',
      discount: 0,
      isFreeship: true,
      weight: 6
    },
    {
      id: '100k',
      shortLabel: 'GIẢM 100K',
      title: 'LÌ XÌ 100.000Đ',
      fullLabel: 'Giảm trực tiếp 100.000đ',
      desc: 'Trừ thẳng 100.000đ vào giá đặt mua máy hút bụi Rowanto VS6 ngay hôm nay!',
      code: 'LIXI100K',
      discount: 100000,
      isFreeship: false,
      weight: 90
    },
    {
      id: '30k',
      shortLabel: 'GIẢM 30K',
      title: 'LÌ XÌ 30.000Đ',
      fullLabel: 'Giảm trực tiếp 30.000đ',
      desc: 'Trừ thẳng 30.000đ vào đơn hàng Rowanto VS6 khi hoàn tất đăng ký hôm nay.',
      code: 'LIXI30K',
      discount: 30000,
      isFreeship: false,
      weight: 1
    },
    {
      id: '50k',
      shortLabel: 'GIẢM 50K',
      title: 'LÌ XÌ 50.000Đ',
      fullLabel: 'Giảm trực tiếp 50.000đ',
      desc: 'Trừ thẳng 50.000đ vào đơn hàng Rowanto VS6 khi hoàn tất đăng ký hôm nay.',
      code: 'LIXI50K',
      discount: 50000,
      isFreeship: false,
      weight: 1
    },
    {
      id: '80k',
      shortLabel: 'GIẢM 80K',
      title: 'LÌ XÌ 80.000Đ',
      fullLabel: 'Giảm trực tiếp 80.000đ',
      desc: 'Trừ thẳng 80.000đ vào đơn hàng Rowanto VS6 khi hoàn tất đăng ký hôm nay.',
      code: 'LIXI80K',
      discount: 80000,
      isFreeship: false,
      weight: 1
    },
    {
      id: '200k',
      shortLabel: 'GIẢM 200K',
      title: 'SIÊU LỘC 200.000Đ',
      fullLabel: 'Siêu lộc giảm trực tiếp 200.000đ',
      desc: 'Giải thưởng đặc biệt! Trừ thẳng 200.000đ vào đơn hàng Rowanto VS6 ngay hôm nay.',
      code: 'LIXI200K',
      discount: 200000,
      isFreeship: false,
      weight: 1
    }
  ];

  const lixiModal = document.getElementById('lixi-modal');
  const lixiClose = document.getElementById('lixi-close');
  const lixiFab = document.getElementById('lixi-fab');
  const lixiFabText = document.getElementById('lixi-fab-text');
  const lixiPickerView = document.getElementById('lixi-picker-view');
  const lixiResultView = document.getElementById('lixi-result-view');
  const lixiEnvelopeGrid = document.getElementById('lixi-envelope-grid');
  const lixiWinTitle = document.getElementById('lixi-win-title');
  const lixiWinDesc = document.getElementById('lixi-win-desc');
  const lixiWinCode = document.getElementById('lixi-win-code');
  const lixiClaimBtn = document.getElementById('lixi-claim-btn');
  const lixiConfetti = document.getElementById('lixi-confetti');

  const orderLixiBanner = document.getElementById('order-lixi-banner');
  const orderLixiLabel = document.getElementById('order-lixi-label');
  const orderLixiCode = document.getElementById('order-lixi-code');
  const priceProFinal = document.getElementById('price-pro-final');
  const priceProOld = document.getElementById('price-pro-old');
  const priceProBadge = document.getElementById('price-pro-badge');
  const priceEcoFinal = document.getElementById('price-eco-final');
  const priceEcoOld = document.getElementById('price-eco-old');
  const priceEcoBadge = document.getElementById('price-eco-badge');
  const stickyCtaBtn = document.getElementById('sticky-cta-btn');
  const pinnedStockPrice = document.getElementById('pinned-stock-price');
  const headerPromoText = document.getElementById('header-promo-text');
  const heroPriceFinal = document.getElementById('hero-price-final');
  const heroEcoPrice = document.getElementById('hero-eco-price');
  const heroCtaText = document.getElementById('hero-cta-text');

  let activeLixiPrize = null;
  let isPickingEnvelope = false;

  function formatVND(amount) {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';
  }

  function formatShortK(amount) {
    const k = Math.round(amount / 1000);
    return k.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'K';
  }

  function syncDynamicCTAPrices() {
    const basePro = 2350000;
    const baseEco = 2250000;
    const discount = activeLixiPrize && activeLixiPrize.discount > 0 ? activeLixiPrize.discount : 0;
    const isFreeship = Boolean(activeLixiPrize && activeLixiPrize.isFreeship);

    const finalPro = Math.max(0, basePro - discount);
    const finalEco = Math.max(0, baseEco - discount);

    const selectedRadio = form ? form.querySelector('input[name="package"]:checked') : null;
    const pkgKey = selectedRadio ? selectedRadio.getAttribute('data-pkg-key') : 'pro';

    if (stickyCtaBtn) {
      if (pkgKey === 'eco') {
        stickyCtaBtn.textContent = isFreeship
          ? `VS6 ECO ${formatShortK(finalEco)} • FREESHIP 0Đ`
          : `VS6 ECO CHỈ ${formatShortK(finalEco)} • 5 PHỤ KIỆN`;
      } else {
        stickyCtaBtn.textContent = isFreeship
          ? `VS6 PRO ${formatShortK(finalPro)} • FREESHIP 0Đ`
          : `VS6 PRO CHỈ ${formatShortK(finalPro)} • 9 PHỤ KIỆN`;
      }
    }

    if (pinnedStockPrice) {
      pinnedStockPrice.textContent = formatShortK(finalPro);
    }
    if (headerPromoText) {
      headerPromoText.textContent = isFreeship
        ? `VS6 Pro ${formatShortK(finalPro)} • Freeship 0đ`
        : `VS6 Pro ${formatShortK(finalPro)} • 9 Phụ Kiện`;
    }
    if (heroPriceFinal) {
      heroPriceFinal.textContent = formatVND(finalPro);
    }
    if (heroEcoPrice) {
      heroEcoPrice.textContent = `• Bản Eco ${formatShortK(finalEco)}`;
    }
    if (heroCtaText) {
      heroCtaText.textContent = isFreeship
        ? `ĐẶT NGAY VS6 PRO – ${formatVND(finalPro).toUpperCase()} + FREESHIP`
        : `ĐẶT NGAY VS6 PRO – CHỈ ${formatVND(finalPro).toUpperCase()}`;
    }
    if (submitBtn && !submitBtn.disabled) {
      if (pkgKey === 'consult') {
        submitBtn.textContent = 'ĐĂNG KÝ NHẬN TƯ VẤN MIỄN PHÍ →';
      } else {
        const activePrice = pkgKey === 'eco' ? finalEco : finalPro;
        submitBtn.textContent =
          discount > 0
            ? `HOÀN TẤT ĐẶT HÀNG — CHỈ ${formatVND(activePrice).toUpperCase()} →`
            : isFreeship
              ? `HOÀN TẤT ĐẶT HÀNG — FREESHIP 0Đ →`
              : 'HOÀN TẤT ĐẶT HÀNG NGAY →';
      }
    }
  }

  function pickWeightedPrize() {
    const totalWeight = LIXI_PRIZES.reduce((sum, p) => sum + p.weight, 0);
    let rand = Math.random() * totalWeight;
    for (const prize of LIXI_PRIZES) {
      rand -= prize.weight;
      if (rand <= 0) return prize;
    }
    return LIXI_PRIZES[0];
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function burstConfetti() {
    if (!lixiConfetti) return;
    lixiConfetti.innerHTML = '';
    const colors = ['#FCD34D', '#F59E0B', '#FEF08A', '#FB923C', '#FFFFFF', '#FDE047'];
    for (let i = 0; i < 28; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.animationDelay = `${Math.random() * 0.35}s`;
      piece.style.animationDuration = `${1.0 + Math.random() * 0.7}s`;
      lixiConfetti.appendChild(piece);
    }
  }

  function applyPrizeToOrderForm(prize) {
    if (!prize) return;
    activeLixiPrize = prize;

    if (lixiFabText) {
      lixiFabText.textContent = prize.shortLabel;
    }

    if (orderLixiBanner && orderLixiLabel && orderLixiCode) {
      orderLixiLabel.textContent = prize.fullLabel;
      orderLixiCode.textContent = prize.code;
      orderLixiBanner.classList.remove('hidden');
    }

    const basePro = 2350000;
    const baseEco = 2250000;

    if (prize.discount > 0) {
      if (priceProFinal) priceProFinal.textContent = formatVND(basePro - prize.discount);
      if (priceProOld) priceProOld.textContent = formatVND(basePro);
      if (priceProBadge) {
        priceProBadge.textContent = `Đã trừ ${prize.shortLabel.replace('GIẢM ', '')}`;
        priceProBadge.classList.remove('hidden');
      }

      if (priceEcoFinal) priceEcoFinal.textContent = formatVND(baseEco - prize.discount);
      if (priceEcoOld) priceEcoOld.textContent = formatVND(baseEco);
      if (priceEcoBadge) {
        priceEcoBadge.textContent = `Đã trừ ${prize.shortLabel.replace('GIẢM ', '')}`;
        priceEcoBadge.classList.remove('hidden');
      }
    } else if (prize.isFreeship) {
      if (priceProBadge) {
        priceProBadge.textContent = '+ Freeship 0đ';
        priceProBadge.classList.remove('hidden');
      }
      if (priceEcoBadge) {
        priceEcoBadge.textContent = '+ Freeship 0đ';
        priceEcoBadge.classList.remove('hidden');
      }
    }

    syncDynamicCTAPrices();
  }

  function showLixiResult(prize, withConfetti) {
    if (!lixiPickerView || !lixiResultView) return;
    if (lixiWinTitle) lixiWinTitle.textContent = prize.title;
    if (lixiWinDesc) lixiWinDesc.textContent = prize.desc;
    if (lixiWinCode) lixiWinCode.textContent = prize.code;

    lixiPickerView.classList.add('hidden');
    lixiResultView.classList.remove('hidden');
    if (withConfetti) burstConfetti();
  }

  function renderEnvelopes() {
    if (!lixiEnvelopeGrid) return;
    lixiEnvelopeGrid.innerHTML = '';
    const blessings = [
      { word: 'PHÚC', sub: 'Khai lộc' },
      { word: 'LỘC', sub: 'Như ý' },
      { word: 'TÀI', sub: 'Phát đạt' },
      { word: 'AN', sub: 'Bình an' },
      { word: 'KHANG', sub: 'Thịnh vượng' },
      { word: 'XUÂN', sub: 'May mắn' }
    ];
    blessings.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.envIndex = String(idx);
      btn.className =
        'lixi-envelope-card group relative w-full rounded-[14px] border-[1.5px] border-amber-300/90 flex flex-col items-center justify-between pt-0 pb-2.5 px-1.5 hover:-translate-y-1.5 active:scale-95 transition-all duration-200 cursor-pointer overflow-hidden';
      btn.innerHTML = `
        <!-- Inner thin gold frame -->
        <span class="pointer-events-none absolute inset-[4px] rounded-[10px] border border-amber-200/35"></span>

        <!-- Curved Top Envelope Flap -->
        <div class="relative w-full h-[36%] bg-gradient-to-b from-[#EF4444] via-[#DC2626] to-[#B91C1C] rounded-b-[52%] border-b-[1.5px] border-amber-300/90 shadow-[0_3px_8px_rgba(69,10,10,0.45)] flex items-end justify-center">
          <!-- Gold Coin Seal positioned across the flap curve -->
          <div class="translate-y-1/2 w-10 h-10 rounded-full bg-gradient-to-br from-amber-100 via-yellow-300 to-amber-500 border-2 border-amber-100 shadow-[0_3px_10px_rgba(0,0,0,0.4)] flex items-center justify-center group-hover:scale-110 transition-transform">
            <span class="text-[#880E16] font-black text-[10px] tracking-tight leading-none">${item.word}</span>
          </div>
        </div>

        <!-- Subtle Apricot Blossom Watermark -->
        <div class="relative z-10 mt-5 text-center space-y-0.5">
          <p class="text-[10px] font-black text-amber-200 uppercase tracking-wider leading-tight">${item.sub}</p>
          <p class="text-[8.5px] font-bold text-amber-100/75 tracking-wide">✦ Chạm mở ✦</p>
        </div>

        <!-- Bottom Gold Trim Accent -->
        <span class="pointer-events-none absolute bottom-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-amber-300/80 to-transparent"></span>
      `;
      btn.addEventListener('click', () => handleEnvelopePick(idx));
      lixiEnvelopeGrid.appendChild(btn);
    });
  }

  function handleEnvelopePick(chosenIndex) {
    if (isPickingEnvelope || activeLixiPrize) return;
    isPickingEnvelope = true;

    const wonPrize = pickWeightedPrize();
    const otherPrizes = shuffleArray(LIXI_PRIZES.filter((p) => p.id !== wonPrize.id));
    let otherCursor = 0;

    const buttons = lixiEnvelopeGrid ? Array.from(lixiEnvelopeGrid.querySelectorAll('button')) : [];
    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      btn.classList.remove('cursor-pointer', 'hover:-translate-y-1.5');
      if (idx === chosenIndex) {
        btn.classList.remove('lixi-envelope-card');
        btn.classList.add('aspect-[2/3]', 'animate-lixi-shake', 'border-2', 'border-amber-100', 'ring-2', 'ring-amber-300', 'bg-gradient-to-b', 'from-amber-100', 'via-yellow-300', 'to-amber-400', 'justify-center', 'gap-1.5', 'py-3');
        btn.innerHTML = `
          <span class="text-[14px] leading-none">🧧</span>
          <span class="text-[9px] font-black uppercase text-[#7F1D1D] tracking-wider">BẠN CHỌN</span>
          <span class="text-[13px] font-black text-[#880E16] leading-tight text-center px-1">${wonPrize.shortLabel}</span>
          <span class="bg-[#880E16] text-amber-200 text-[9px] font-extrabold px-2 py-0.5 rounded-full">Trúng Lộc!</span>
        `;
      } else {
        const revealed = otherPrizes[otherCursor++];
        btn.classList.add('opacity-55', 'scale-95', 'justify-center', 'gap-1', 'py-3');
        btn.innerHTML = `
          <span class="text-[9px] font-bold text-amber-200/80">Bao #${idx + 1}</span>
          <span class="text-[11.5px] font-black text-amber-100 leading-tight text-center px-1">${revealed.shortLabel}</span>
          <span class="text-[8.5px] text-amber-200/70">Đã mở</span>
        `;
      }
    });

    sessionStorage.setItem(LIXI_WIN_STORAGE_KEY, wonPrize.id);
    applyPrizeToOrderForm(wonPrize);

    setTimeout(() => {
      showLixiResult(wonPrize, true);
      isPickingEnvelope = false;
    }, 950);
  }

  function openLixiModal() {
    if (!lixiModal) return;
    if (toastWrap) toastWrap.classList.add('hidden');
    if (activeLixiPrize) {
      showLixiResult(activeLixiPrize, false);
    } else {
      if (lixiPickerView) lixiPickerView.classList.remove('hidden');
      if (lixiResultView) lixiResultView.classList.add('hidden');
      renderEnvelopes();
    }
    lixiModal.classList.remove('hidden');
    lixiModal.classList.add('flex');
    document.body.style.overflow = 'hidden';
  }

  function closeLixiModal() {
    if (!lixiModal || lixiModal.classList.contains('hidden')) return;
    lixiModal.classList.add('hidden');
    lixiModal.classList.remove('flex');
    document.body.style.overflow = '';
    if (!activeLixiPrize) {
      sessionStorage.setItem(LIXI_DISMISSED_KEY, '1');
    }
  }

  if (lixiClose) lixiClose.addEventListener('click', closeLixiModal);
  if (lixiModal) {
    lixiModal.addEventListener('click', (e) => {
      if (e.target === lixiModal) closeLixiModal();
    });
  }
  if (lixiFab) {
    lixiFab.addEventListener('click', openLixiModal);
  }
  if (lixiClaimBtn) {
    lixiClaimBtn.addEventListener('click', () => {
      closeLixiModal();
      if (orderSection) {
        orderSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      if (orderLixiBanner) {
        orderLixiBanner.classList.remove('flash-highlight');
        void orderLixiBanner.offsetWidth;
        orderLixiBanner.classList.add('flash-highlight');
      }
    });
  }

  // Restore previously claimed prize in session
  const savedPrizeId = sessionStorage.getItem(LIXI_WIN_STORAGE_KEY);
  if (savedPrizeId) {
    const found = LIXI_PRIZES.find((p) => p.id === savedPrizeId);
    if (found) {
      applyPrizeToOrderForm(found);
    }
  } else if (!sessionStorage.getItem(LIXI_DISMISSED_KEY)) {
    // Auto-trigger after ~6 seconds on page
    setTimeout(() => {
      const anyOtherModalOpen =
        (lightboxModal && !lightboxModal.classList.contains('hidden')) ||
        (successModal && !successModal.classList.contains('hidden'));
      if (!activeLixiPrize && !sessionStorage.getItem(LIXI_DISMISSED_KEY) && !anyOtherModalOpen) {
        openLixiModal();
      }
    }, LIXI_TRIGGER_DELAY_MS);
  }

  // Keep sticky bottom CTA & submit button synced when customer switches package radio
  if (form) {
    form.querySelectorAll('input[name="package"]').forEach((radio) => {
      radio.addEventListener('change', syncDynamicCTAPrices);
    });
  }
  packageTriggerLinks.forEach((link) => {
    link.addEventListener('click', () => {
      setTimeout(syncDynamicCTAPrices, 0);
    });
  });
  syncDynamicCTAPrices();
  // -------------------------------------------------------------------------
  // 9. SECRET ADMIN MODAL (F2 trên Desktop hoặc chạm 5 lần logo chân trang)
  // -------------------------------------------------------------------------
  const adminModal = document.getElementById('admin-modal');
  const adminClose = document.getElementById('admin-close');
  const adminSave = document.getElementById('admin-save');
  const adminReset = document.getElementById('admin-reset');
  const footerTrigger = document.getElementById('footer-brand-trigger');

  function openAdminModal() {
    if (!adminModal) return;
    const setVal = (id, v) => {
      const el = document.getElementById(id);
      if (el) el.value = v || '';
    };
    setVal('cfg-pixel', SHOP_CONFIG.FB_PIXEL_ID);
    setVal('cfg-sheet', SHOP_CONFIG.GOOGLE_SHEET_WEBAPP_URL);
    setVal('cfg-tg-token', SHOP_CONFIG.TELEGRAM_BOT_TOKEN);
    setVal('cfg-tg-chat', SHOP_CONFIG.TELEGRAM_CHAT_ID);
    setVal('cfg-hotline', SHOP_CONFIG.HOTLINE);

    const orders = JSON.parse(localStorage.getItem('vs6_orders') || '[]');
    const countEl = document.getElementById('admin-order-count');
    const listEl = document.getElementById('admin-orders-list');
    if (countEl) countEl.textContent = String(orders.length);
    if (listEl) {
      listEl.innerHTML = orders.length
        ? orders
            .map(
              (o) =>
                `<div class="p-2 bg-slate-50 border border-slate-200 rounded-lg"><strong>${escapeHTML(o.name)}</strong> - ${escapeHTML(o.phone)}<br><span class="text-slate-500">${escapeHTML(o.product)} | ${escapeHTML(o.time || '')}</span></div>`
            )
            .join('')
        : '<p class="text-slate-400 italic">Chưa có đơn hàng nào được lưu.</p>';
    }
    adminModal.classList.remove('hidden');
    adminModal.classList.add('flex');
  }

  function closeAdminModal() {
    if (!adminModal) return;
    adminModal.classList.add('hidden');
    adminModal.classList.remove('flex');
  }

  if (adminClose) adminClose.addEventListener('click', closeAdminModal);
  if (adminModal) {
    adminModal.addEventListener('click', (e) => {
      if (e.target === adminModal) closeAdminModal();
    });
  }
  if (adminSave) {
    adminSave.addEventListener('click', () => {
      const getVal = (id) => (document.getElementById(id)?.value || '').trim();
      localStorage.setItem('vs6_fb_pixel_id', getVal('cfg-pixel') || DEFAULT_CONFIG.FB_PIXEL_ID);
      localStorage.setItem('vs6_sheet_url', getVal('cfg-sheet') || DEFAULT_CONFIG.GOOGLE_SHEET_WEBAPP_URL);
      localStorage.setItem('vs6_tg_token', getVal('cfg-tg-token') || DEFAULT_CONFIG.TELEGRAM_BOT_TOKEN);
      localStorage.setItem('vs6_tg_chat', getVal('cfg-tg-chat') || DEFAULT_CONFIG.TELEGRAM_CHAT_ID);
      localStorage.setItem('vs6_hotline', getVal('cfg-hotline') || DEFAULT_CONFIG.HOTLINE);
      window.location.reload();
    });
  }
  if (adminReset) {
    adminReset.addEventListener('click', () => {
      ['vs6_fb_pixel_id', 'vs6_sheet_url', 'vs6_tg_token', 'vs6_tg_chat', 'vs6_hotline'].forEach((k) =>
        localStorage.removeItem(k)
      );
      window.location.reload();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'F2') {
      e.preventDefault();
      openAdminModal();
    }
  });

  if (footerTrigger) {
    let tapCount = 0;
    let tapTimer = null;
    footerTrigger.addEventListener('click', () => {
      tapCount += 1;
      clearTimeout(tapTimer);
      if (tapCount >= 5) {
        tapCount = 0;
        openAdminModal();
      } else {
        tapTimer = setTimeout(() => {
          tapCount = 0;
        }, 1200);
      }
    });
  }
})();
