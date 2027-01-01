/* ==========================================================================
   DJ GIA CARP (giacarp.id.vn) — Demo Set Deck, Profile Media, Bio & Booking
   ========================================================================== */

(() => {
  'use strict';

  const TRACKS = [
    {
      title: 'Demo Set 01 — Vina House',
      styleLabel: 'Vina House',
      genre: 'VINA HOUSE · 138 BPM',
      desc: 'Nhịp độ cao trào, giàu năng lượng đặc trưng của Vina House cho khung giờ bùng nổ trên sân khấu club và festival.',
      audioUrl: 'music/set-01-vinahouse.mp3',
      bpm: 138,
      demoSeconds: 90,
      rootFreq: 82.41, // E2
      scale: [0, 3, 7, 10, 12],
      pattern: [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1],
      waveSeed: 1.4,
    },
    {
      title: 'Demo Set 02 — Houselak',
      styleLabel: 'Houselak',
      genre: 'HOUSELAK · 130 BPM',
      desc: 'Tiết tấu cuốn hút, bassline chắc gọn đậm chất Houselak phù hợp cho không gian club đêm muộn và lounge sôi động.',
      audioUrl: 'music/set-02-houselak.mp3',
      bpm: 130,
      demoSeconds: 90,
      rootFreq: 98.0, // G2
      scale: [0, 2, 3, 7, 10],
      pattern: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 0],
      waveSeed: 2.9,
    },
    {
      title: 'Demo Set 03 — EDM & Open Format',
      styleLabel: 'EDM · Open Format',
      genre: 'EDM · OPEN FORMAT · 128 BPM',
      desc: 'Kết hợp linh hoạt giữa EDM và Open Format để giữ trọn nhiệt lượng xuyên suốt mọi loại hình sự kiện.',
      audioUrl: 'music/set-03-edm-openformat.mp3',
      bpm: 128,
      demoSeconds: 90,
      rootFreq: 110.0, // A2
      scale: [0, 3, 5, 7, 10],
      pattern: [1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 1],
      waveSeed: 4.5,
    },
  ];

  const PROFILE_PHOTOS = [
    {
      src: 'assets/dj_press.jpg',
      alt: 'Chân dung Profile DJ Gia Carp trong phòng thu',
      caption: '01 · Press Portrait — DJ Gia Carp',
    },
    {
      src: 'assets/dj_hero.jpg',
      alt: 'DJ Gia Carp biểu diễn dưới ánh đèn sân khấu',
      caption: '02 · Live Booth Silhouette — DJ Gia Carp',
    },
    {
      src: 'assets/dj_club.jpg',
      alt: 'Không khí sàn nhảy nhìn từ sau bục DJ',
      caption: '03 · Mainstage Atmosphere — DJ Gia Carp',
    },
    {
      src: 'assets/dj_booth_detail.jpg',
      alt: 'Cận cảnh thao tác bàn mixer trong set diễn',
      caption: '04 · Mixer Detail — DJ Gia Carp',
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

  // ---- Demo Set Audio Deck (MP3 + Web Audio Fallback) ----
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
  const trackListEl = document.getElementById('trackList');

  const audioEl = new Audio();
  audioEl.preload = 'metadata';
  audioEl.volume = parseFloat(volumeSlider.value);

  let currentTrackIndex = 0;
  let playbackMode = 'none'; // 'file' | 'synth' | 'none'
  let isPlaying = false;
  let elapsedSeconds = 0;
  let activeDuration = 90;
  let audioCtx = null;
  let masterGain = null;
  let stepTimer = null;
  let uiTimer = null;
  let stepIndex = 0;
  let bars = [];

  const formatTime = (sec) => {
    if (!Number.isFinite(sec) || sec < 0) return '00:00';
    const s = Math.floor(sec);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    if (h > 0) {
      return `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
    }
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

    const progress = activeDuration > 0 ? Math.min(1, elapsedSeconds / activeDuration) : 0;
    const total = bars.length;
    const gap = 3;
    const barW = Math.max(2, (width - gap * (total - 1)) / total);
    const midY = height / 2;

    bars.forEach((amp, i) => {
      const x = i * (barW + gap);
      const ratio = i / total;
      const barH = Math.max(6, amp * (height - 10));
      const y = midY - barH / 2;
      ctx.fillStyle = ratio <= progress ? '#f38cb4' : 'rgba(255, 224, 236, 0.24)';
      ctx.fillRect(x, y, barW, barH);
    });

    ctx.restore();
  };

  const renderTrackList = () => {
    trackListEl.innerHTML = '';
    TRACKS.forEach((track, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `track-row${idx === currentTrackIndex ? ' is-active' : ''}`;
      btn.id = `trackBtn${idx}`;
      btn.dataset.track = String(idx);
      btn.setAttribute('role', 'listitem');

      const numSpan = document.createElement('span');
      numSpan.className = 'track-num mono';
      numSpan.textContent = String(idx + 1).padStart(2, '0');

      const nameSpan = document.createElement('span');
      nameSpan.className = 'track-name';
      nameSpan.textContent = track.title;

      const styleSpan = document.createElement('span');
      styleSpan.className = 'track-style';
      styleSpan.textContent = track.styleLabel;

      const bpmSpan = document.createElement('span');
      bpmSpan.className = 'track-bpm mono';
      bpmSpan.textContent = `${track.bpm} BPM`;

      const lenSpan = document.createElement('span');
      lenSpan.className = 'track-len mono';
      lenSpan.textContent = formatTime(track.demoSeconds);

      btn.append(numSpan, nameSpan, styleSpan, bpmSpan, lenSpan);
      btn.addEventListener('click', () => loadTrack(idx, true));
      trackListEl.appendChild(btn);
    });
  };

  const ensureAudioCtx = () => {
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
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(44, time + 0.13);
    gain.gain.setValueAtTime(0.85, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.3);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(time);
    osc.stop(time + 0.32);
  };

  const playHat = (time, open = false) => {
    const bufferSize = Math.floor(audioCtx.sampleRate * (open ? 0.1 : 0.035));
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 7200;

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(open ? 0.15 : 0.08, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + (open ? 0.095 : 0.032));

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
    filter.frequency.setValueAtTime(520, time);
    filter.frequency.exponentialRampToValueAtTime(180, time + 0.17);
    gain.gain.setValueAtTime(0.24, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.21);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    osc.start(time);
    osc.stop(time + 0.22);
  };

  const setPlayingUI = (playing, statusText) => {
    isPlaying = playing;
    playToggleBtn.classList.toggle('is-playing', playing);
    playToggleBtn.setAttribute('aria-label', playing ? 'Tạm dừng Demo Set' : 'Phát Demo Set');
    deck.classList.toggle('is-deck-playing', playing);
    if (statusText) audioStatus.textContent = statusText;
  };

  const stopAll = (pausedLabel = true) => {
    audioEl.pause();
    clearInterval(stepTimer);
    clearInterval(uiTimer);
    stepTimer = null;
    uiTimer = null;
    playbackMode = 'none';
    setPlayingUI(false, pausedLabel && elapsedSeconds > 0 ? 'Đã tạm dừng' : 'Sẵn sàng phát');
  };

  const startSynthFallback = (track) => {
    if (!ensureAudioCtx()) {
      setPlayingUI(false, 'Trình duyệt không hỗ trợ phát âm thanh');
      return;
    }
    playbackMode = 'synth';
    activeDuration = track.demoSeconds;
    deckDuration.textContent = formatTime(activeDuration);
    const stepMs = (60 / track.bpm / 4) * 1000;
    setPlayingUI(true, `Đang phát demo · ${track.bpm} BPM`);

    const triggerStep = () => {
      const now = audioCtx.currentTime;
      const step = stepIndex % 16;
      if (step % 4 === 0) playKick(now);
      if (step % 4 === 2) playHat(now, true);
      else if (step % 2 === 1) playHat(now, false);
      if (track.pattern[step]) {
        const semi = track.scale[(Math.floor(stepIndex / 8) + step) % track.scale.length];
        playBass(now, track.rootFreq * Math.pow(2, semi / 12));
      }
      stepIndex++;
    };

    triggerStep();
    stepTimer = setInterval(triggerStep, stepMs);
    uiTimer = setInterval(() => {
      elapsedSeconds += 0.2;
      if (elapsedSeconds >= activeDuration) {
        elapsedSeconds = 0;
        stepIndex = 0;
      }
      deckTime.textContent = formatTime(elapsedSeconds);
      drawWaveform();
    }, 200);
  };

  const startPlayback = async () => {
    const track = TRACKS[currentTrackIndex];
    if (track.audioUrl) {
      try {
        if (audioEl.dataset.src !== track.audioUrl) {
          audioEl.src = track.audioUrl;
          audioEl.dataset.src = track.audioUrl;
        }
        await audioEl.play();
        playbackMode = 'file';
        setPlayingUI(true, `Đang phát · ${track.bpm} BPM`);
        return;
      } catch {
        startSynthFallback(track);
      }
    } else {
      startSynthFallback(track);
    }
  };

  audioEl.addEventListener('loadedmetadata', () => {
    if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
      activeDuration = audioEl.duration;
      deckDuration.textContent = formatTime(activeDuration);
      drawWaveform();
    }
  });

  audioEl.addEventListener('timeupdate', () => {
    if (playbackMode === 'file') {
      elapsedSeconds = audioEl.currentTime;
      deckTime.textContent = formatTime(elapsedSeconds);
      drawWaveform();
    }
  });

  audioEl.addEventListener('ended', () => {
    elapsedSeconds = 0;
    setPlayingUI(false, 'Đã phát xong');
    drawWaveform();
  });

  const loadTrack = (index, autoPlay = false) => {
    currentTrackIndex = index;
    const track = TRACKS[index];
    const wasPlaying = isPlaying;
    stopAll(false);

    elapsedSeconds = 0;
    stepIndex = 0;
    activeDuration = track.demoSeconds;
    audioEl.currentTime = 0;
    audioEl.src = '';
    audioEl.dataset.src = '';

    deckTitle.textContent = track.title;
    deckGenre.textContent = track.genre;
    deckDesc.textContent = track.desc;
    deckTime.textContent = '00:00';
    deckDuration.textContent = formatTime(track.demoSeconds);

    renderTrackList();
    bars = generateBars(track.waveSeed);
    drawWaveform();

    if (autoPlay || wasPlaying) {
      startPlayback();
    }
  };

  playToggleBtn.addEventListener('click', () => {
    if (isPlaying) stopAll(true);
    else startPlayback();
  });

  volumeSlider.addEventListener('input', () => {
    const val = parseFloat(volumeSlider.value);
    audioEl.volume = val;
    if (masterGain && audioCtx) {
      masterGain.gain.setTargetAtTime(val, audioCtx.currentTime, 0.03);
    }
  });

  waveformWrap.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const target = ratio * activeDuration;
    elapsedSeconds = target;
    if (playbackMode === 'file' && Number.isFinite(audioEl.duration)) {
      audioEl.currentTime = target;
    }
    deckTime.textContent = formatTime(elapsedSeconds);
    drawWaveform();
  });

  window.addEventListener('resize', drawWaveform);
  loadTrack(0, false);

  // ---- Profile Media Filter ----
  const mediaFilterBtns = Array.from(document.querySelectorAll('[data-media-filter]'));
  const videoGroup = document.getElementById('videoGroup');
  const photoGroup = document.getElementById('photoGroup');

  mediaFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.mediaFilter;
      mediaFilterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      videoGroup.hidden = filter === 'photo';
      photoGroup.hidden = filter === 'video';
    });
  });

  // ---- Video Modal ----
  const videoModal = document.getElementById('videoModal');
  const videoModalStage = document.getElementById('videoModalStage');
  const videoModalTitle = document.getElementById('videoModalTitle');
  const videoModalDesc = document.getElementById('videoModalDesc');
  const videoExternalLink = document.getElementById('videoExternalLink');
  const closeVideoModalBtn = document.getElementById('closeVideoModalBtn');

  const closeVideoModal = () => {
    videoModal.hidden = true;
    videoModal.setAttribute('aria-hidden', 'true');
    videoModalStage.innerHTML = '';
  };

  document.querySelectorAll('.video-card').forEach((card) => {
    card.addEventListener('click', () => {
      const title = card.dataset.videoTitle;
      const desc = card.dataset.videoDesc;
      const src = card.dataset.videoSrc;
      const poster = card.dataset.videoPoster;
      const external = card.dataset.videoExternal;

      videoModalTitle.textContent = title;
      videoModalDesc.textContent = desc;
      videoExternalLink.href = external;
      videoModalStage.innerHTML = '';

      if (src) {
        const video = document.createElement('video');
        video.src = src;
        video.poster = poster;
        video.controls = true;
        video.playsInline = true;
        video.addEventListener('error', () => {
          videoModalStage.innerHTML = '';
          const img = document.createElement('img');
          img.src = poster;
          img.alt = title;
          const note = document.createElement('div');
          note.className = 'video-stage-note';
          const p = document.createElement('p');
          p.textContent = 'Xem đầy đủ các video biểu diễn trực tiếp mới nhất của DJ Gia Carp trên YouTube & TikTok.';
          note.appendChild(p);
          videoModalStage.append(img, note);
        });
        videoModalStage.appendChild(video);
      } else {
        const img = document.createElement('img');
        img.src = poster;
        img.alt = title;
        const note = document.createElement('div');
        note.className = 'video-stage-note';
        const p = document.createElement('p');
        p.textContent = 'Xem đầy đủ các video biểu diễn trực tiếp mới nhất của DJ Gia Carp trên YouTube & TikTok.';
        note.appendChild(p);
        videoModalStage.append(img, note);
      }

      videoModal.hidden = false;
      videoModal.setAttribute('aria-hidden', 'false');
    });
  });

  closeVideoModalBtn.addEventListener('click', closeVideoModal);
  videoModal.addEventListener('click', (e) => {
    if (e.target === videoModal) closeVideoModal();
  });

  // ---- Photo Lightbox ----
  const photoModal = document.getElementById('photoModal');
  const photoModalImg = document.getElementById('photoModalImg');
  const photoModalCaption = document.getElementById('photoModalCaption');
  const photoDownloadLink = document.getElementById('photoDownloadLink');
  const closePhotoModalBtn = document.getElementById('closePhotoModalBtn');
  const prevPhotoBtn = document.getElementById('prevPhotoBtn');
  const nextPhotoBtn = document.getElementById('nextPhotoBtn');
  let activePhotoIdx = 0;

  const showPhoto = (idx) => {
    activePhotoIdx = (idx + PROFILE_PHOTOS.length) % PROFILE_PHOTOS.length;
    const item = PROFILE_PHOTOS[activePhotoIdx];
    photoModalImg.src = item.src;
    photoModalImg.alt = item.alt;
    photoModalCaption.textContent = item.caption;
    photoDownloadLink.href = item.src;
  };

  const closePhotoModal = () => {
    photoModal.hidden = true;
    photoModal.setAttribute('aria-hidden', 'true');
  };

  document.querySelectorAll('.photo-card').forEach((card) => {
    card.addEventListener('click', () => {
      showPhoto(parseInt(card.dataset.photoIdx, 10));
      photoModal.hidden = false;
      photoModal.setAttribute('aria-hidden', 'false');
    });
  });

  prevPhotoBtn.addEventListener('click', () => showPhoto(activePhotoIdx - 1));
  nextPhotoBtn.addEventListener('click', () => showPhoto(activePhotoIdx + 1));
  closePhotoModalBtn.addEventListener('click', closePhotoModal);
  photoModal.addEventListener('click', (e) => {
    if (e.target === photoModal) closePhotoModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!videoModal.hidden) closeVideoModal();
      if (!photoModal.hidden) closePhotoModal();
    } else if (!photoModal.hidden) {
      if (e.key === 'ArrowLeft') showPhoto(activePhotoIdx - 1);
      if (e.key === 'ArrowRight') showPhoto(activePhotoIdx + 1);
    }
  });

  // ---- Bilingual Bio Switcher ----
  const langBtns = Array.from(document.querySelectorAll('.lang-btn'));
  const bioVi = document.getElementById('bioVi');
  const bioEn = document.getElementById('bioEn');

  langBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const lang = btn.dataset.lang;
      langBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      bioVi.hidden = lang === 'en';
      bioEn.hidden = lang === 'vi';
      bioEn.classList.toggle('bio-block-en', lang === 'both');
    });
  });

  // ---- Reusable Copy Helper ----
  const copyText = async (text, onDone) => {
    try {
      await navigator.clipboard.writeText(text);
      onDone(true);
    } catch {
      onDone(false);
    }
  };

  // Copy EPK Summary
  const copyEpkBtn = document.getElementById('copyEpkBtn');
  const copyFeedback = document.getElementById('copyFeedback');
  const epkSummary =
    'DJ Gia Carp (giacarp.id.vn)\n' +
    'Thể loại: Open Format (Vina House, Houselak, EDM, Open Format)\n' +
    'Đào tạo: Trường Đại học Sư phạm Nghệ thuật Trung ương (National University of Art Education)\n' +
    'Tiểu sử (VI): Đam mê âm nhạc từ năm 14 tuổi, theo học chính quy tại Trường ĐH Sư phạm Nghệ thuật Trung ương để mang đến những set nhạc bứt phá và cháy hết mình.\n' +
    'Zalo: 0389311563 | Gmail: djgiacarp@gmail.com\n' +
    'MB Bank: 206686868999';

  copyEpkBtn.addEventListener('click', () => {
    copyText(epkSummary, (ok) => {
      copyFeedback.textContent = ok ? 'Đã sao chép tóm tắt EPK.' : 'Không thể sao chép tự động.';
      setTimeout(() => (copyFeedback.textContent = ''), 3200);
    });
  });

  // Copy Bank Account Number
  const copyBankBtn = document.getElementById('copyBankBtn');
  const bankFeedback = document.getElementById('bankFeedback');
  copyBankBtn.addEventListener('click', () => {
    copyText('206686868999', (ok) => {
      bankFeedback.textContent = ok ? 'Đã sao chép: 206686868999 (MB Bank)' : 'Không thể sao chép tự động.';
      setTimeout(() => (bankFeedback.textContent = ''), 3200);
    });
  });

  // Copy Zalo & Email mini buttons
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.dataset.copy;
      const original = btn.textContent;
      copyText(value, (ok) => {
        btn.textContent = ok ? 'Đã chép' : 'Lỗi';
        setTimeout(() => (btn.textContent = original), 2000);
      });
    });
  });

  // ---- Booking Form ----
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
      formError.textContent = 'Vui lòng điền đầy đủ Họ tên/Đơn vị, Zalo/Email và Địa điểm.';
      return;
    }

    lastBookingText = [
      'Yêu cầu đặt lịch DJ Gia Carp',
      `- Người liên hệ: ${name}`,
      `- Zalo / Email: ${contact}`,
      `- Loại sự kiện: ${eventType}`,
      `- Ngày dự kiến: ${eventDate}`,
      `- Địa điểm: ${location}`,
      `- Ghi chú: ${notes}`,
    ].join('\n');

    const subject = encodeURIComponent(`[Booking DJ Gia Carp] ${eventType} — ${eventDate}`);
    const body = encodeURIComponent(lastBookingText);
    mailtoDraftLink.href = `mailto:djgiacarp@gmail.com?subject=${subject}&body=${body}`;

    bookingSummaryText.textContent =
      `Bản nháp đặt lịch "${eventType}" tại ${location} (${eventDate}) đã sẵn sàng. Bấm gửi qua Gmail hoặc sao chép gửi Zalo 0389311563.`;

    bookingForm.hidden = true;
    bookingSuccess.hidden = false;
  });

  copyBookingBtn.addEventListener('click', () => {
    if (!lastBookingText) return;
    copyText(lastBookingText, (ok) => {
      copyBookingBtn.textContent = ok ? 'Đã sao chép ✓' : 'Không copy được';
      setTimeout(() => (copyBookingBtn.textContent = 'Sao chép để gửi Zalo'), 2400);
    });
  });

  resetFormBtn.addEventListener('click', () => {
    bookingForm.reset();
    bookingSuccess.hidden = true;
    bookingForm.hidden = false;
  });
})();
