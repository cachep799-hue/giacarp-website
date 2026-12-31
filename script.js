/* ==========================================================================
   GIACARP (giacarp.id.vn) — Interactive Mix Deck, Filters, EPK & Booking
   Tip: Để dùng nhạc thật (MP3), thêm thuộc tính `audioUrl` vào từng track
   hoặc nhúng iframe SoundCloud/Mixcloud thay cho Web Audio demo.
   ========================================================================== */

(() => {
  'use strict';

  // ---- Track definitions (easy to edit with your real mixes) ----
  const TRACKS = [
    {
      title: 'Đêm Không Ngủ Vol. 04',
      genre: 'DEEP HOUSE · 122 BPM · F MINOR',
      desc: 'Giai điệu ấm, bassline dày và tiết tấu vinyl phù hợp cho khung giờ mở màn hoặc rooftop lúc hoàng hôn.',
      bpm: 122,
      demoSeconds: 90,
      rootFreq: 87.31, // F2
      scale: [0, 3, 7, 10, 12],
      pattern: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 0],
      waveSeed: 1.7,
    },
    {
      title: 'Sài Gòn 03:00 AM',
      genre: 'MELODIC TECHNO · 128 BPM · A MINOR',
      desc: 'Nhịp trống dồn dập, lớp synth lan rộng và cao trào sắc nét dành cho khung giờ peak-time trong hầm club.',
      bpm: 128,
      demoSeconds: 90,
      rootFreq: 110.0, // A2
      scale: [0, 2, 3, 7, 10],
      pattern: [1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 1],
      waveSeed: 3.1,
    },
    {
      title: 'Bình Minh Trên Sông',
      genre: 'BREAKBEAT · AFRO · 125 BPM · D MINOR',
      desc: 'Bộ gõ linh hoạt pha âm hưởng organic nhẹ nhàng, đưa sàn nhảy chậm lại khi ánh sáng đầu ngày lên.',
      bpm: 125,
      demoSeconds: 90,
      rootFreq: 73.42, // D2
      scale: [0, 3, 5, 7, 10],
      pattern: [1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0],
      waveSeed: 4.8,
    },
  ];

  // ---- Header scroll & mobile drawer ----
  const header = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  const updateHeader = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 36);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  const setDrawerOpen = (open) => {
    menuToggle.classList.toggle('is-open', open);
    mobileDrawer.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  menuToggle.addEventListener('click', () => {
    setDrawerOpen(!mobileDrawer.classList.contains('is-open'));
  });

  mobileDrawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setDrawerOpen(false));
  });

  // ---- Interactive Waveform & Web Audio Preview Deck ----
  const playToggleBtn = document.getElementById('playToggleBtn');
  const deck = document.querySelector('.deck');
  const deckTitle = document.getElementById('deckTitle');
  const deckGenre = document.getElementById('deckGenre');
  const deckDesc = document.getElementById('deckDesc');
  const deckTime = document.getElementById('deckTime');
  const deckDuration = document.getElementById('deckDuration');
  const audioStatus = document.getElementById('audioStatus');
  const volumeSlider = document.getElementById('volumeSlider');
  const waveformWrap = document.getElementById('waveformWrap');
  const canvas = document.getElementById('waveformCanvas');
  const ctx = canvas.getContext('2d');
  const trackBtns = Array.from(document.querySelectorAll('.track-row'));

  let currentTrackIndex = 0;
  let isPlaying = false;
  let elapsedSeconds = 0;
  let audioCtx = null;
  let masterGain = null;
  let stepTimer = null;
  let uiTimer = null;
  let stepIndex = 0;
  let bars = [];

  const formatTime = (sec) => {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  };

  const generateBars = (seed) => {
    const count = 96;
    const result = [];
    for (let i = 0; i < count; i++) {
      const x = i / count;
      const env = Math.sin(x * Math.PI);
      const waveA = Math.abs(Math.sin(i * 0.34 + seed));
      const waveB = Math.abs(Math.cos(i * 0.71 + seed * 1.4));
      const h = 0.2 + (waveA * 0.5 + waveB * 0.3) * (0.45 + 0.55 * env);
      result.push(Math.min(0.96, h));
    }
    return result;
  };

  const drawWaveform = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(300, Math.floor(rect.width));
    const height = Math.max(70, Math.floor(rect.height));

    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const track = TRACKS[currentTrackIndex];
    const progress = Math.min(1, elapsedSeconds / track.demoSeconds);
    const total = bars.length;
    const gap = 3;
    const barW = Math.max(2, (width - gap * (total - 1)) / total);
    const midY = height / 2;

    bars.forEach((amp, i) => {
      const x = i * (barW + gap);
      const ratio = i / total;
      const barH = Math.max(6, amp * (height - 10));
      const y = midY - barH / 2;

      if (ratio <= progress) {
        ctx.fillStyle = '#e8622a';
      } else {
        ctx.fillStyle = 'rgba(243, 239, 230, 0.22)';
      }

      ctx.fillRect(x, y, barW, barH);
    });

    ctx.restore();
  };

  const ensureAudio = () => {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return false;
      audioCtx = new AudioContextClass();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = parseFloat(volumeSlider.value);
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return true;
  };

  const playKick = (time) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.14);
    gain.gain.setValueAtTime(0.85, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.34);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(time);
    osc.stop(time + 0.35);
  };

  const playHat = (time, open = false) => {
    const bufferSize = Math.floor(audioCtx.sampleRate * (open ? 0.11 : 0.04));
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 6800;

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(open ? 0.16 : 0.09, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + (open ? 0.1 : 0.038));

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    noise.start(time);
  };

  const playBass = (time, freq) => {
    const osc = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, time);
    filter.frequency.exponentialRampToValueAtTime(160, time + 0.18);
    gain.gain.setValueAtTime(0.24, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    osc.start(time);
    osc.stop(time + 0.24);
  };

  const playPadChord = (time, rootFreq, scale) => {
    [0, 1, 2].forEach((idx) => {
      const semi = scale[idx % scale.length];
      const freq = rootFreq * 2 * Math.pow(2, semi / 12);
      const osc = audioCtx.createOscillator();
      const filter = audioCtx.createBiquadFilter();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, time);
      filter.type = 'lowpass';
      filter.frequency.value = 950;
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(0.045, time + 0.25);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 1.85);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);
      osc.start(time);
      osc.stop(time + 1.9);
    });
  };

  const stopPlayback = () => {
    isPlaying = false;
    clearInterval(stepTimer);
    clearInterval(uiTimer);
    stepTimer = null;
    uiTimer = null;
    playToggleBtn.classList.remove('is-playing');
    playToggleBtn.setAttribute('aria-label', 'Phát bản mix');
    deck.classList.remove('is-deck-playing');
    audioStatus.textContent = elapsedSeconds > 0 ? 'Đã tạm dừng' : 'Sẵn sàng phát thử';
  };

  const startPlayback = () => {
    if (!ensureAudio()) {
      audioStatus.textContent = 'Trình duyệt không hỗ trợ Web Audio';
      return;
    }

    const track = TRACKS[currentTrackIndex];
    const stepMs = (60 / track.bpm / 4) * 1000; // 16th notes
    isPlaying = true;
    playToggleBtn.classList.add('is-playing');
    playToggleBtn.setAttribute('aria-label', 'Tạm dừng bản mix');
    deck.classList.add('is-deck-playing');
    audioStatus.textContent = `Đang phát thử · ${track.bpm} BPM`;

    const triggerStep = () => {
      const now = audioCtx.currentTime;
      const step = stepIndex % 16;

      if (step % 4 === 0) {
        playKick(now);
      }
      if (step % 4 === 2) {
        playHat(now, true);
      } else if (step % 2 === 1) {
        playHat(now, false);
      }
      if (track.pattern[step]) {
        const semi = track.scale[(Math.floor(stepIndex / 8) + step) % track.scale.length];
        playBass(now, track.rootFreq * Math.pow(2, semi / 12));
      }
      if (step === 0 && (stepIndex / 16) % 2 === 0) {
        playPadChord(now, track.rootFreq, track.scale);
      }

      stepIndex++;
    };

    triggerStep();
    stepTimer = setInterval(triggerStep, stepMs);
    uiTimer = setInterval(() => {
      elapsedSeconds += 0.2;
      if (elapsedSeconds >= track.demoSeconds) {
        elapsedSeconds = 0;
        stepIndex = 0;
      }
      deckTime.textContent = formatTime(elapsedSeconds);
      drawWaveform();
    }, 200);
  };

  const loadTrack = (index, autoPlay = false) => {
    currentTrackIndex = index;
    const track = TRACKS[index];
    const wasPlaying = isPlaying;
    stopPlayback();

    elapsedSeconds = 0;
    stepIndex = 0;
    deckTitle.textContent = track.title;
    deckGenre.textContent = track.genre;
    deckDesc.textContent = track.desc;
    deckTime.textContent = '00:00';
    deckDuration.textContent = formatTime(track.demoSeconds);

    trackBtns.forEach((btn, i) => {
      btn.classList.toggle('is-active', i === index);
    });

    bars = generateBars(track.waveSeed);
    drawWaveform();

    if (autoPlay || wasPlaying) {
      startPlayback();
    }
  };

  playToggleBtn.addEventListener('click', () => {
    if (isPlaying) stopPlayback();
    else startPlayback();
  });

  trackBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.track, 10);
      loadTrack(idx, true);
    });
  });

  volumeSlider.addEventListener('input', () => {
    if (masterGain && audioCtx) {
      masterGain.gain.setTargetAtTime(parseFloat(volumeSlider.value), audioCtx.currentTime, 0.03);
    }
  });

  waveformWrap.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    elapsedSeconds = ratio * TRACKS[currentTrackIndex].demoSeconds;
    deckTime.textContent = formatTime(elapsedSeconds);
    drawWaveform();
  });

  window.addEventListener('resize', drawWaveform);
  loadTrack(0, false);

  // ---- Show filter tabs ----
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const showRows = Array.from(document.querySelectorAll('.show-row'));

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      showRows.forEach((row) => {
        row.hidden = filter !== 'all' && row.dataset.category !== filter;
      });
    });
  });

  // ---- Copy EPK summary ----
  const copyEpkBtn = document.getElementById('copyEpkBtn');
  const copyFeedback = document.getElementById('copyFeedback');
  const epkSummary =
    'GIACARP (giacarp.id.vn) — DJ & Selector tại TP. Hồ Chí Minh. ' +
    'Dòng nhạc: Deep House, Melodic Techno, Breakbeat. ' +
    'Kinh nghiệm: 6+ năm, 140+ buổi diễn club, rooftop & sự kiện thương hiệu. ' +
    'Rider chuẩn: 2-3x CDJ-3000 + DJM-A9 / Xone:96. ' +
    'Booking: booking@giacarp.id.vn';

  copyEpkBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(epkSummary);
      copyFeedback.textContent = 'Đã sao chép tóm tắt EPK.';
    } catch {
      copyFeedback.textContent = 'Không thể truy cập clipboard tự động.';
    }
    setTimeout(() => {
      copyFeedback.textContent = '';
    }, 3200);
  });

  // ---- RSVP Modal ----
  const rsvpModal = document.getElementById('rsvpModal');
  const rsvpTitle = document.getElementById('rsvpTitle');
  const rsvpForm = document.getElementById('rsvpForm');
  const rsvpDone = document.getElementById('rsvpDone');
  const closeRsvpBtn = document.getElementById('closeRsvpBtn');

  const closeModal = () => {
    rsvpModal.hidden = true;
    rsvpModal.setAttribute('aria-hidden', 'true');
  };

  document.querySelectorAll('.rsvp-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      rsvpTitle.textContent = btn.dataset.event;
      rsvpDone.hidden = true;
      rsvpForm.hidden = false;
      rsvpForm.reset();
      rsvpModal.hidden = false;
      rsvpModal.setAttribute('aria-hidden', 'false');
    });
  });

  closeRsvpBtn.addEventListener('click', closeModal);
  rsvpModal.addEventListener('click', (e) => {
    if (e.target === rsvpModal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !rsvpModal.hidden) closeModal();
  });

  rsvpForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('rsvpName').value.trim();
    const contact = document.getElementById('rsvpContact').value.trim();
    if (!name || !contact) return;
    rsvpForm.hidden = true;
    rsvpDone.textContent = `Đã ghi nhận giữ chỗ cho ${name} (${contact}). Chúng tôi sẽ liên hệ trước ngày diễn.`;
    rsvpDone.hidden = false;
  });

  // ---- Booking Form (Static-friendly Mailto + Copy Brief) ----
  const bookingForm = document.getElementById('bookingForm');
  const formError = document.getElementById('formError');
  const bookingSuccess = document.getElementById('bookingSuccess');
  const bookingSummaryText = document.getElementById('bookingSummaryText');
  const mailtoDraftLink = document.getElementById('mailtoDraftLink');
  const copyBookingBtn = document.getElementById('copyBookingBtn');
  const resetFormBtn = document.getElementById('resetFormBtn');

  let lastBookingText = '';

  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    formError.textContent = '';

    const name = document.getElementById('senderName').value.trim();
    const contact = document.getElementById('senderContact').value.trim();
    const eventType = document.getElementById('eventType').value;
    const eventDate = document.getElementById('eventDate').value || 'Chưa chốt ngày';
    const location = document.getElementById('eventLocation').value.trim();
    const notes = document.getElementById('eventNotes').value.trim() || 'Không có ghi chú thêm.';

    if (!name || !contact || !location) {
      formError.textContent = 'Vui lòng điền đầy đủ Họ tên/Đơn vị, Email/Zalo và Địa điểm.';
      return;
    }

    lastBookingText = [
      `Yêu cầu đặt lịch DJ GIACARP`,
      `- Người liên hệ: ${name}`,
      `- Email / Zalo: ${contact}`,
      `- Loại sự kiện: ${eventType}`,
      `- Ngày dự kiến: ${eventDate}`,
      `- Địa điểm: ${location}`,
      `- Ghi chú: ${notes}`,
    ].join('\n');

    const subject = encodeURIComponent(`[Booking GIACARP] ${eventType} — ${eventDate}`);
    const body = encodeURIComponent(lastBookingText);
    mailtoDraftLink.href = `mailto:booking@giacarp.id.vn?subject=${subject}&body=${body}`;

    bookingSummaryText.textContent =
      `Bản nháp đặt lịch cho "${eventType}" tại ${location} (${eventDate}) đã sẵn sàng. Bấm nút bên dưới để mở email hoặc sao chép gửi qua Zalo.`;

    bookingForm.hidden = true;
    bookingSuccess.hidden = false;
  });

  copyBookingBtn.addEventListener('click', async () => {
    if (!lastBookingText) return;
    try {
      await navigator.clipboard.writeText(lastBookingText);
      copyBookingBtn.textContent = 'Đã sao chép ✓';
      setTimeout(() => {
        copyBookingBtn.textContent = 'Sao chép nội dung';
      }, 2400);
    } catch {
      copyBookingBtn.textContent = 'Không copy được';
    }
  });

  resetFormBtn.addEventListener('click', () => {
    bookingForm.reset();
    bookingSuccess.hidden = true;
    bookingForm.hidden = false;
  });
})();
