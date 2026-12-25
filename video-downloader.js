/**
 * CalcEquator Universal Video Downloader Engine
 * Auto-detects 20+ social/video platforms, connects to FastAPI /api/fetch-info & /api/download,
 * handles clipboard paste, loading states, thumbnails, error states, and safe streaming downloads.
 */

(function () {
  'use strict';

  const CLIENT_PLATFORM_HINTS = [
    { id: 'youtube', name: 'YouTube', domains: ['youtube.com', 'youtu.be', 'music.youtube.com'], icon: 'fa-brands fa-youtube', color: 'text-rose-400', badge: 'bg-rose-500/15 text-rose-400 border-rose-500/30', note: 'HD MP4 + FFmpeg merge & MP3 Audio' },
    { id: 'instagram', name: 'Instagram', domains: ['instagram.com', 'instagr.am', 'ddinstagram.com'], icon: 'fa-brands fa-instagram', color: 'text-pink-400', badge: 'bg-pink-500/15 text-pink-400 border-pink-500/30', note: 'Reels, Posts & Public Stories' },
    { id: 'tiktok', name: 'TikTok', domains: ['tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com'], icon: 'fa-brands fa-tiktok', color: 'text-cyan-400', badge: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30', note: 'No-watermark stream prioritized' },
    { id: 'facebook', name: 'Facebook', domains: ['facebook.com', 'fb.watch', 'fb.com'], icon: 'fa-brands fa-facebook', color: 'text-sky-400', badge: 'bg-sky-500/15 text-sky-400 border-sky-500/30', note: 'Reels, Watch & Public Videos' },
    { id: 'twitter', name: 'X (Twitter)', domains: ['x.com', 'twitter.com', 'fxtwitter.com', 'vxtwitter.com'], icon: 'fa-brands fa-x-twitter', color: 'text-slate-200', badge: 'bg-slate-500/20 text-slate-200 border-slate-400/30', note: 'Videos & GIFs' },
    { id: 'snapchat', name: 'Snapchat', domains: ['snapchat.com', 't.snapchat.com'], icon: 'fa-brands fa-snapchat', color: 'text-amber-400', badge: 'bg-amber-500/15 text-amber-400 border-amber-500/30', note: 'Spotlight Public Clips' },
    { id: 'threads', name: 'Threads', domains: ['threads.net', 'threads.com'], icon: 'fa-brands fa-threads', color: 'text-slate-200', badge: 'bg-slate-500/20 text-slate-200 border-slate-400/30', note: 'Public Video Posts' },
    { id: 'dailymotion', name: 'Dailymotion', domains: ['dailymotion.com', 'dai.ly'], icon: 'fa-solid fa-play', color: 'text-sky-400', badge: 'bg-sky-500/15 text-sky-400 border-sky-500/30', note: 'HD & SD Video Streams' },
    { id: 'vimeo', name: 'Vimeo', domains: ['vimeo.com', 'player.vimeo.com'], icon: 'fa-brands fa-vimeo-v', color: 'text-sky-400', badge: 'bg-sky-500/15 text-sky-400 border-sky-500/30', note: 'High-bitrate Video' },
    { id: 'rumble', name: 'Rumble', domains: ['rumble.com'], icon: 'fa-solid fa-video', color: 'text-emerald-400', badge: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30', note: 'Direct MP4 / HD' },
    { id: 'bilibili', name: 'Bilibili', domains: ['bilibili.com', 'b23.tv'], icon: 'fa-solid fa-tv', color: 'text-sky-400', badge: 'bg-sky-500/15 text-sky-400 border-sky-500/30', note: 'Merged HD Video & Audio' },
    { id: 'pinterest', name: 'Pinterest', domains: ['pinterest.com', 'pin.it', 'pinterest.in', 'pinterest.co.uk'], icon: 'fa-brands fa-pinterest', color: 'text-rose-400', badge: 'bg-rose-500/15 text-rose-400 border-rose-500/30', note: 'Video Pins & Idea Pins' },
    { id: 'reddit', name: 'Reddit', domains: ['reddit.com', 'redd.it', 'v.redd.it'], icon: 'fa-brands fa-reddit-alien', color: 'text-orange-400', badge: 'bg-orange-500/15 text-orange-400 border-orange-500/30', note: 'Video + Audio auto-merged via FFmpeg' },
    { id: 'linkedin', name: 'LinkedIn', domains: ['linkedin.com', 'lnkd.in'], icon: 'fa-brands fa-linkedin', color: 'text-sky-400', badge: 'bg-sky-500/15 text-sky-400 border-sky-500/30', note: 'Public Feed Videos' },
    { id: 'tumblr', name: 'Tumblr', domains: ['tumblr.com', 'tmblr.co'], icon: 'fa-brands fa-tumblr', color: 'text-indigo-400', badge: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30', note: 'Video Posts' },
    { id: 'sharechat', name: 'ShareChat', domains: ['sharechat.com'], icon: 'fa-solid fa-share-nodes', color: 'text-amber-400', badge: 'bg-amber-500/15 text-amber-400 border-amber-500/30', note: 'Regional Short Videos' },
    { id: 'moj', name: 'Moj', domains: ['mojapp.in', 'moj.onelink.me'], icon: 'fa-solid fa-clapperboard', color: 'text-amber-400', badge: 'bg-amber-500/15 text-amber-400 border-amber-500/30', note: 'Short Clips' },
    { id: 'josh', name: 'Josh', domains: ['myjosh.in', 'share.myjosh.in'], icon: 'fa-solid fa-fire', color: 'text-orange-400', badge: 'bg-orange-500/15 text-orange-400 border-orange-500/30', note: 'Short Clips' },
    { id: 'twitch', name: 'Twitch', domains: ['twitch.tv', 'clips.twitch.tv'], icon: 'fa-brands fa-twitch', color: 'text-purple-400', badge: 'bg-purple-500/15 text-purple-400 border-purple-500/30', note: 'Clips & VODs' },
    { id: 'kick', name: 'Kick', domains: ['kick.com'], icon: 'fa-solid fa-k', color: 'text-emerald-400', badge: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30', note: 'Stream Clips & VODs' }
  ];

  function resolveApiBase() {
    if (typeof window.CALCEQUATOR_API_BASE === 'string' && window.CALCEQUATOR_API_BASE.trim()) {
      return window.CALCEQUATOR_API_BASE.trim().replace(/\/+$/, '');
    }
    try {
      const params = new URLSearchParams(window.location.search);
      const customApi = params.get('api');
      if (customApi && /^https?:\/\//i.test(customApi)) {
        return customApi.trim().replace(/\/+$/, '');
      }
    } catch (_) { /* ignore */ }

    const { protocol, hostname, port } = window.location;
    if (protocol === 'file:') {
      return 'http://127.0.0.1:8000';
    }
    const isLocalHost = hostname === '127.0.0.1' || hostname === 'localhost' || hostname === '[::1]';
    if (isLocalHost && port && port !== '8000') {
      return 'http://127.0.0.1:8000';
    }
    return '';
  }

  function detectClientPlatform(rawUrl) {
    try {
      const u = new URL(rawUrl.trim());
      if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
      const host = u.hostname.toLowerCase().replace(/^www\./, '');
      for (const p of CLIENT_PLATFORM_HINTS) {
        if (p.domains.some(d => host === d || host.endsWith('.' + d))) {
          return p;
        }
      }
      if (host.includes('.pinterest.')) {
        return CLIENT_PLATFORM_HINTS.find(p => p.id === 'pinterest');
      }
      return {
        id: 'web',
        name: host,
        icon: 'fa-solid fa-film',
        color: 'text-[#38BDF8]',
        badge: 'bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/30',
        note: 'Auto-extracting media URL'
      };
    } catch (_) {
      return null;
    }
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function initVideoDownloader() {
    const root = document.getElementById('video-downloader-app');
    if (!root) return;

    let API_BASE = resolveApiBase();
    const apiUrl = (path) => `${API_BASE}${path}`;

    const form = document.getElementById('vd-form');
    const urlInput = document.getElementById('vd-url-input');
    const pasteBtn = document.getElementById('vd-paste-btn');
    const clearBtn = document.getElementById('vd-clear-btn');
    const fetchBtn = document.getElementById('vd-fetch-btn');
    const fetchBtnText = document.getElementById('vd-fetch-btn-text');
    const fetchBtnSpinner = document.getElementById('vd-fetch-spinner');
    const liveDetectBadge = document.getElementById('vd-live-detect');
    const statusPill = document.getElementById('vd-engine-status');

    const loadingCard = document.getElementById('vd-loading-card');
    const errorBox = document.getElementById('vd-error-box');
    const errorMsg = document.getElementById('vd-error-msg');
    const resultCard = document.getElementById('vd-result-card');
    const downloadStatus = document.getElementById('vd-download-status');
    const downloadStatusText = document.getElementById('vd-download-status-text');
    const directFallbackLink = document.getElementById('vd-direct-fallback-link');
    const hiddenIframe = document.getElementById('vd-download-iframe');

    const thumbImg = document.getElementById('vd-thumb-img');
    const thumbFallback = document.getElementById('vd-thumb-fallback');
    const durationBadge = document.getElementById('vd-duration-badge');
    const platformBadge = document.getElementById('vd-platform-badge');
    const videoTitleEl = document.getElementById('vd-video-title');
    const uploaderEl = document.getElementById('vd-uploader');
    const platformNoteEl = document.getElementById('vd-platform-note');
    const qualitySelect = document.getElementById('vd-quality-select');
    const primaryDownloadBtn = document.getElementById('vd-primary-download-btn');
    const quickButtonsWrap = document.getElementById('vd-quick-buttons');

    let currentMetadata = null;
    let activeAbortController = null;
    let statusHideTimer = null;

    function triggerToast(message) {
      const toast = document.getElementById('toast');
      const toastMsg = document.getElementById('toast-message');
      if (!toast || !toastMsg) return;
      toastMsg.textContent = message;
      toast.classList.remove('translate-y-20', 'opacity-0');
      setTimeout(() => toast.classList.add('translate-y-20', 'opacity-0'), 3000);
    }

    function showError(message) {
      if (!errorBox || !errorMsg) return;
      errorMsg.textContent = message;
      errorBox.classList.remove('hidden');
      if (resultCard) resultCard.classList.add('hidden');
    }

    function hideError() {
      if (errorBox) errorBox.classList.add('hidden');
    }

    function setLoading(isLoading) {
      if (fetchBtn) fetchBtn.disabled = isLoading;
      if (fetchBtnText) fetchBtnText.textContent = isLoading ? 'Fetching...' : 'Fetch Video';
      if (fetchBtnSpinner) fetchBtnSpinner.classList.toggle('hidden', !isLoading);
      if (loadingCard) loadingCard.classList.toggle('hidden', !isLoading);
    }

    function updateLiveDetection(raw) {
      if (!liveDetectBadge) return;
      const hint = detectClientPlatform(raw);
      if (!hint) {
        liveDetectBadge.className = 'hidden';
        liveDetectBadge.innerHTML = '';
        return;
      }
      liveDetectBadge.className = `inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${hint.badge}`;
      liveDetectBadge.innerHTML = `<i class="${escapeHtml(hint.icon)}"></i><span>Detected: ${escapeHtml(hint.name)}</span>`;
    }

    async function probeLocalFallbackBackend() {
      if (API_BASE) return false;
      const host = window.location.hostname;
      if (host === '127.0.0.1' || host === 'localhost' || host === '[::1]') return false;
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 2500);
      try {
        const res = await fetch('http://127.0.0.1:8000/api/health', { method: 'GET', signal: ctrl.signal });
        const data = await res.json();
        if (res.ok && data.ok) {
          API_BASE = 'http://127.0.0.1:8000';
          return data;
        }
      } catch (_) {
        // Local engine not reachable from browser
      } finally {
        clearTimeout(t);
      }
      return false;
    }

    async function checkBackendHealth() {
      if (!statusPill) return;
      try {
        const res = await fetch(apiUrl('/api/health'), { method: 'GET' });
        const data = await res.json();
        if (res.ok && data.ok) {
          const ffNote = data.ffmpeg_available ? 'yt-dlp + FFmpeg Active' : 'yt-dlp Active (No FFmpeg)';
          statusPill.innerHTML = `<span class="w-2 h-2 rounded-full bg-[#A3E635] animate-pulse"></span><span>${ffNote}</span>`;
          return;
        }
      } catch (_) { /* check local fallback below */ }

      const localData = await probeLocalFallbackBackend();
      if (localData) {
        const ffNote = localData.ffmpeg_available ? 'yt-dlp + FFmpeg Active (Local Engine)' : 'yt-dlp Active (Local Engine)';
        statusPill.innerHTML = `<span class="w-2 h-2 rounded-full bg-[#A3E635] animate-pulse"></span><span>${ffNote}</span>`;
        return;
      }

      const isStaticHost = window.location.hostname.endsWith('github.io') || window.location.hostname.endsWith('workers.dev');
      statusPill.innerHTML = isStaticHost
        ? `<span class="w-2 h-2 rounded-full bg-amber-400"></span><span>Static Host • Open <a href="http://127.0.0.1:8000/video-downloader.html" class="underline text-[#38BDF8] ml-1">127.0.0.1:8000</a></span>`
        : `<span class="w-2 h-2 rounded-full bg-amber-400"></span><span>Backend Offline (Run: python server.py)</span>`;
    }

    function parseFilenameFromDisposition(headerVal, fallbackExt) {
      if (headerVal) {
        const utfMatch = headerVal.match(/filename\*=UTF-8''([^;]+)/i);
        if (utfMatch && utfMatch[1]) {
          try {
            return decodeURIComponent(utfMatch[1]);
          } catch (_) { /* fall through */ }
        }
        const basicMatch = headerVal.match(/filename="([^"]+)"/i);
        if (basicMatch && basicMatch[1]) return basicMatch[1];
      }
      return `CalcEquator_Video.${fallbackExt || 'mp4'}`;
    }

    function buildDownloadHref(opt) {
      if (!currentMetadata || !opt) return '#';
      const params = new URLSearchParams({
        url: currentMetadata.url,
        quality: opt.quality || 'best',
        title: (currentMetadata.title || '').slice(0, 120)
      });
      if (opt.format_id) {
        params.set('format_id', opt.format_id);
      }
      return apiUrl(`/api/download?${params.toString()}`);
    }

    async function startDownload(opt) {
      if (!currentMetadata || !opt) return;
      if (opt.available === false) {
        showError('FFmpeg is not available on the server, which is required for MP3 audio conversion.');
        return;
      }
      const href = buildDownloadHref(opt);
      if (downloadStatus && downloadStatusText && directFallbackLink) {
        clearTimeout(statusHideTimer);
        downloadStatusText.textContent = `Preparing ${opt.label}... Merging stream & sending file to your browser.`;
        directFallbackLink.href = href;
        downloadStatus.classList.remove('hidden');
      }
      triggerToast(`Starting download: ${opt.label}`);

      // Cross-origin backend (e.g., GitHub Pages -> 127.0.0.1:8000 or Render): fetch stream as Blob cleanly
      if (API_BASE) {
        try {
          const res = await fetch(href, { method: 'GET' });
          if (!res.ok) {
            let errJson = {};
            try { errJson = await res.json(); } catch (_) {}
            throw new Error(errJson.error || errJson.detail || `Download failed (${res.status}).`);
          }
          const blob = await res.blob();
          const filename = parseFilenameFromDisposition(res.headers.get('Content-Disposition'), opt.ext);
          const blobUrl = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = blobUrl;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
          if (downloadStatus) downloadStatus.classList.add('hidden');
          triggerToast(`Downloaded: ${filename}`);
        } catch (err) {
          if (downloadStatus) downloadStatus.classList.add('hidden');
          showError(err.message || 'Unable to download media stream.');
        }
        return;
      }

      statusHideTimer = setTimeout(() => {
        if (downloadStatus) downloadStatus.classList.add('hidden');
      }, 12000);

      if (hiddenIframe) {
        hiddenIframe.src = href;
      } else {
        window.location.assign(href);
      }
    }

    if (hiddenIframe) {
      hiddenIframe.addEventListener('load', () => {
        try {
          const doc = hiddenIframe.contentDocument || hiddenIframe.contentWindow?.document;
          const bodyText = doc?.body?.innerText?.trim() || '';
          if (bodyText.startsWith('{')) {
            const parsed = JSON.parse(bodyText);
            if (parsed && parsed.error) {
              if (downloadStatus) downloadStatus.classList.add('hidden');
              showError(parsed.error);
            }
          }
        } catch (_) {
          // Cross-origin download navigation — handled natively by browser
        }
      });
    }

    function renderMetadata(data) {
      currentMetadata = data;
      const plat = data.platform || {};
      const hint = CLIENT_PLATFORM_HINTS.find(p => p.id === plat.id);
      const badgeCls = hint ? hint.badge : 'bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/30';
      const iconCls = plat.icon || (hint && hint.icon) || 'fa-solid fa-film';

      if (platformBadge) {
        platformBadge.className = `inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${badgeCls}`;
        platformBadge.innerHTML = `<i class="${escapeHtml(iconCls)}"></i><span>${escapeHtml(plat.name || 'Video')}</span>`;
      }

      if (videoTitleEl) videoTitleEl.textContent = data.title || 'Untitled Video';
      if (uploaderEl) {
        uploaderEl.innerHTML = data.uploader
          ? `<i class="fa-solid fa-user-check text-[#38BDF8] text-[10px]"></i> <span>${escapeHtml(data.uploader)}</span>`
          : '';
      }
      if (platformNoteEl) {
        const noteText = plat.note || (hint && hint.note) || 'Ready for instant stream download';
        platformNoteEl.innerHTML = `<i class="fa-solid fa-circle-info text-[#A3E635] text-[10px]"></i> <span>${escapeHtml(noteText)}</span>`;
      }
      if (durationBadge) {
        durationBadge.textContent = data.duration_label || '--:--';
      }

      // Thumbnail with no-referrer + backend proxy fallback
      if (thumbImg && thumbFallback) {
        thumbFallback.innerHTML = `<i class="${escapeHtml(iconCls)} text-4xl text-slate-400"></i>`;
        if (data.thumbnail) {
          let triedProxy = false;
          thumbImg.classList.remove('hidden');
          thumbFallback.classList.add('hidden');
          thumbImg.onerror = () => {
            if (!triedProxy) {
              triedProxy = true;
              thumbImg.src = apiUrl(`/api/thumbnail?url=${encodeURIComponent(data.thumbnail)}`);
            } else {
              thumbImg.classList.add('hidden');
              thumbFallback.classList.remove('hidden');
            }
          };
          thumbImg.src = data.thumbnail;
        } else {
          thumbImg.classList.add('hidden');
          thumbFallback.classList.remove('hidden');
        }
      }

      // Populate Quality Dropdown & Quick Buttons
      const formats = Array.isArray(data.formats) ? data.formats : [];
      if (qualitySelect) {
        qualitySelect.innerHTML = formats.map((f, idx) => {
          const sizePart = f.size_label ? ` (${f.size_label})` : '';
          const unavail = f.available === false ? ' [Requires FFmpeg]' : '';
          return `<option value="${idx}" ${f.available === false ? 'disabled' : ''}>${escapeHtml(f.label + sizePart + unavail)}</option>`;
        }).join('');
      }

      if (quickButtonsWrap) {
        quickButtonsWrap.innerHTML = formats.map((f, idx) => {
          const isMp3 = f.ext === 'mp3';
          const isBest = f.quality === 'best';
          const disabled = f.available === false;
          const btnStyle = isBest
            ? 'bg-[#A3E635]/15 border-[#A3E635]/50 text-[#A3E635] hover:bg-[#A3E635]/25'
            : isMp3
              ? 'bg-purple-500/15 border-purple-500/40 text-purple-300 hover:bg-purple-500/25'
              : 'bg-[#161F30] border-[#26334D] text-slate-200 hover:border-[#38BDF8] hover:text-white';
          return `
            <button
              type="button"
              data-format-idx="${idx}"
              ${disabled ? 'disabled title="Requires FFmpeg on server"' : ''}
              class="vd-quick-dl-btn px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${btnStyle}"
            >
              <span class="flex items-center gap-1.5 truncate">
                <i class="fa-solid ${isMp3 ? 'fa-music' : 'fa-download'} text-[11px]"></i>
                <span class="truncate">${escapeHtml(f.badge || f.label)}</span>
              </span>
              ${f.size_label ? `<span class="text-[10px] font-mono opacity-80 shrink-0">${escapeHtml(f.size_label)}</span>` : ''}
            </button>
          `;
        }).join('');
      }

      if (resultCard) resultCard.classList.remove('hidden');
    }

    async function handleFetchInfo(e) {
      if (e) e.preventDefault();
      hideError();
      if (downloadStatus) downloadStatus.classList.add('hidden');

      const rawUrl = (urlInput?.value || '').trim();
      if (!rawUrl) {
        showError('Please paste a valid video URL first.');
        urlInput?.focus();
        return;
      }

      let parsed;
      try {
        parsed = new URL(rawUrl);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          throw new Error('Protocol');
        }
      } catch (_) {
        showError('Invalid URL format. Include https:// (for example: https://www.youtube.com/watch?v=...).');
        return;
      }

      if (activeAbortController) {
        activeAbortController.abort();
      }
      activeAbortController = new AbortController();
      const timeoutId = setTimeout(() => activeAbortController.abort(), 45000);

      setLoading(true);
      if (resultCard) resultCard.classList.add('hidden');

      try {
        let response = await fetch(apiUrl('/api/fetch-info'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: rawUrl }),
          signal: activeAbortController.signal
        });

        let data = {};
        try {
          data = await response.json();
        } catch (_) {
          data = {};
        }

        if ((response.status === 405 || response.status === 404) && !data.error && !API_BASE) {
          const localReady = await probeLocalFallbackBackend();
          if (localReady) {
            response = await fetch(apiUrl('/api/fetch-info'), {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ url: rawUrl }),
              signal: activeAbortController.signal
            });
            try { data = await response.json(); } catch (_) { data = {}; }
          }
        }

        if (!response.ok || !data.ok) {
          if ((response.status === 405 || response.status === 404) && !data.error && !API_BASE) {
            throw new Error(
              'Static host (GitHub Pages / Cloudflare) cannot run Python yt-dlp directly. Start server.py on your PC (or open http://127.0.0.1:8000/video-downloader.html) or deploy server.py to Render and pass ?api=https://your-render-url.'
            );
          }
          throw new Error(data.error || data.detail || `Server error (${response.status}).`);
        }

        renderMetadata(data);
        triggerToast(`Loaded ${data.platform?.name || 'Video'} formats!`);
      } catch (err) {
        if (err.name === 'AbortError') {
          showError('Request timed out after 45 seconds. Please check the link or try again.');
        } else if (err instanceof TypeError) {
          showError('Could not connect to the downloader API server. Start the local backend with: python server.py (port 8000).');
        } else {
          showError(err.message || 'Unable to fetch video information.');
        }
      } finally {
        clearTimeout(timeoutId);
        setLoading(false);
      }
    }

    // Event Wiring
    if (form) form.addEventListener('submit', handleFetchInfo);

    if (urlInput) {
      let detectTimer;
      urlInput.addEventListener('input', (e) => {
        clearTimeout(detectTimer);
        detectTimer = setTimeout(() => updateLiveDetection(e.target.value), 120);
      });
    }

    if (pasteBtn) {
      pasteBtn.addEventListener('click', async () => {
        if (!navigator.clipboard || !navigator.clipboard.readText) {
          triggerToast('Clipboard access unavailable — press Ctrl+V inside the box.');
          urlInput?.focus();
          return;
        }
        try {
          const text = (await navigator.clipboard.readText()).trim();
          if (!text) {
            triggerToast('Clipboard is empty.');
            return;
          }
          if (urlInput) {
            urlInput.value = text;
            updateLiveDetection(text);
          }
          hideError();
          triggerToast('URL pasted! Click Fetch Video to extract formats.');
        } catch (_) {
          triggerToast('Allow clipboard permission or press Ctrl+V in the URL box.');
          urlInput?.focus();
        }
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (activeAbortController) activeAbortController.abort();
        if (urlInput) {
          urlInput.value = '';
          urlInput.focus();
        }
        currentMetadata = null;
        updateLiveDetection('');
        hideError();
        if (resultCard) resultCard.classList.add('hidden');
        if (downloadStatus) downloadStatus.classList.add('hidden');
        setLoading(false);
      });
    }

    if (primaryDownloadBtn) {
      primaryDownloadBtn.addEventListener('click', () => {
        if (!currentMetadata || !qualitySelect) return;
        const idx = parseInt(qualitySelect.value, 10) || 0;
        const chosen = currentMetadata.formats[idx];
        if (chosen) startDownload(chosen);
      });
    }

    if (quickButtonsWrap) {
      quickButtonsWrap.addEventListener('click', (e) => {
        const btn = e.target.closest('.vd-quick-dl-btn');
        if (!btn || !currentMetadata) return;
        const idx = parseInt(btn.getAttribute('data-format-idx'), 10);
        const chosen = currentMetadata.formats[idx];
        if (chosen) startDownload(chosen);
      });
    }

    // Platform Directory Pills -> Helpful example placeholder focus
    document.querySelectorAll('.vd-platform-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        const sampleDomain = pill.getAttribute('data-sample-url');
        if (urlInput && sampleDomain) {
          urlInput.placeholder = `Paste ${pill.getAttribute('data-platform-name')} link (e.g. ${sampleDomain})`;
          urlInput.focus();
          urlInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    });

    checkBackendHealth();
  }

  document.addEventListener('DOMContentLoaded', initVideoDownloader);
})();
