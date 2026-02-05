/**
 * Match Coach Report - App Controller
 *
 * Fetches report data from API, manages theme switching,
 * and coordinates rendering across 4 theme modules.
 */

(function () {
    'use strict';

    // ── Config ────────────────────────────────────────────────
    const SESSION_ID = window.SESSION_ID;
    const STATIC_MODE = window.STATIC_MODE || false;
    const API_BASE = STATIC_MODE ? `sessions/${SESSION_ID}` : `/api/sessions/${SESSION_ID}`;

    // ── Theme registry ────────────────────────────────────────
    // Each theme JS file registers: window.renderXxx(report, ctx)
    // and optionally: window.initXxx() for post-render setup
    const THEMES = {
        'scrollytelling': { render: 'renderScrollytelling', init: 'initScrollytelling' },
        'split-screen':   { render: 'renderSplitScreen',    init: 'initSplitScreen' },
        'infographic':    { render: 'renderInfographic',     init: 'initInfographic' },
        'editorial':      { render: 'renderEditorial',       init: 'initEditorial' },
    };

    window.reportData = null; // Make global for video player audio access
    let currentTheme = localStorage.getItem('match-coach-theme') || 'infographic';

    // ── API helpers ───────────────────────────────────────────

    function clipUrl(clipNum) {
        if (STATIC_MODE) {
            return `${API_BASE}/clips/compressed/clip_${String(clipNum).padStart(3, '0')}.mp4`;
        }
        return `${API_BASE}/clip/${clipNum}`;
    }

    function fullVideoUrl() {
        if (STATIC_MODE) {
            return `${API_BASE}/full_match.mp4`;
        }
        return `${API_BASE}/video`;
    }

    async function fetchReport() {
        if (STATIC_MODE) {
            const resp = await fetch(`${API_BASE}/report.json`);
            if (!resp.ok) throw new Error(`Failed to load report (${resp.status})`);
            return await resp.json();
        }
        const resp = await fetch(`${API_BASE}/report/json`);
        if (!resp.ok) throw new Error(`Failed to load report (${resp.status})`);
        const data = await resp.json();
        return data.report || data;
    }

    // ── Context object passed to renderers ────────────────────
    // Renderers receive this so they can build video URLs without
    // knowing the API structure directly.
    function buildContext() {
        return {
            sessionId: SESSION_ID,
            clipUrl: clipUrl,
            fullVideoUrl: fullVideoUrl,
            formatTime: formatTime,
            formatDuration: formatDuration,
        };
    }

    // ── Utility helpers ───────────────────────────────────────

    function formatTime(seconds) {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${String(s).padStart(2, '0')}`;
    }

    function formatDuration(totalSeconds) {
        const m = Math.floor(totalSeconds / 60);
        const s = totalSeconds % 60;
        if (m === 0) return `${s} sec`;
        return `${m} min ${s} sec`;
    }

    /**
     * Makes timestamp references clickable.
     * Handles formats: [0:45], (around 0:12-0:15), (0:20-0:22), etc.
     * When clicked, opens the video overlay for that timestamp's clip.
     * Also handles HTML escaping of the text.
     *
     * @param {string} text - Text containing timestamp references
     * @param {number} clipInterval - Seconds per clip (default 10)
     * @param {string} context - Audio context: 'goodplay', 'mistake', or 'full' (default 'full')
     * @returns {string} HTML with clickable timestamps (properly escaped)
     */
    function makeTimestampsClickable(text, clipInterval = 10, context = 'full', finalIndex = null) {
        if (!text) return '';

        // First escape HTML entities
        const escapeHtml = (str) => {
            return String(str)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;');
        };

        const escaped = escapeHtml(text);

        // First handle comma-separated timestamps like (10s-20s, 20s-30s)
        let processed = escaped.replace(/\(([^)]+,\s*[^)]+)\)/g, (match, content) => {
            // Check if this looks like comma-separated timestamps
            if (/\d+s/.test(content)) {
                // Split by comma and process each timestamp
                const parts = content.split(/,\s*/);
                const clickable = parts.map(part => {
                    const secMatch = part.match(/(\d+)s/);
                    if (secMatch) {
                        const totalSeconds = parseInt(secMatch[1]);
                        const clipNumber = Math.floor(totalSeconds / clipInterval) + 1;
                        const finalParam = finalIndex !== null ? `, ${finalIndex}` : ', null';
                        return `<span class="clickable-timestamp" onclick="window.openVideoOverlay(${clipNumber}, 'Clip ${clipNumber}', '', '${context}'${finalParam})" data-clip="${clipNumber}" data-time="${totalSeconds}" data-context="${context}" data-final-index="${finalIndex}">${part}</span>`;
                    }
                    return part;
                }).join(', ');
                return `(${clickable})`;
            }
            return match; // Not comma-separated timestamps, leave as-is
        });

        // Match single timestamp formats:
        // 1. (around 0:12-0:15) - with "around" and time range M:SS
        // 2. (0:12-0:15) - without "around" M:SS format
        // 3. [0:12] - square brackets M:SS format
        // 4. (around 14s-16s) - seconds only with "around" and "s" suffix
        // 5. (14s-16s) - seconds only with "s" suffix
        // 6. (around 14s) - single second with "around" and "s" suffix
        // 7. (14s) - single second with "s" suffix
        // 8. 00:16 - bare timestamp MM:SS or M:SS format
        const timestampPattern = /\((?:around\s+)?(\d{1,2}):(\d{2})(?:-\d{1,2}:\d{2})?\)|\[(\d{1,2}):(\d{2})\]|\((?:around\s+)?(\d{1,3})s(?:-\d{1,3}s)?\)|(?<!\d)(\d{1,2}):(\d{2})(?!\d)/g;

        return processed.replace(timestampPattern, (match, min1, sec1, min2, sec2, secOnly, min3, sec3) => {
            let totalSeconds;

            if (secOnly) {
                // Format: (14s) or (14s-16s)
                totalSeconds = parseInt(secOnly);
            } else {
                // Format: M:SS, [M:SS], or bare MM:SS
                const minutes = min1 || min2 || min3;
                const seconds = sec1 || sec2 || sec3;
                totalSeconds = parseInt(minutes) * 60 + parseInt(seconds);
            }

            const clipNumber = Math.floor(totalSeconds / clipInterval) + 1;

            // Create clickable timestamp span with context and optional finalIndex
            const finalParam = finalIndex !== null ? `, ${finalIndex}` : ', null';
            return `<span class="clickable-timestamp" onclick="window.openVideoOverlay(${clipNumber}, 'Clip ${clipNumber}', '', '${context}'${finalParam})" data-clip="${clipNumber}" data-time="${totalSeconds}" data-context="${context}" data-final-index="${finalIndex}">${match}</span>`;
        });
    }

    // Export to window for theme renderers
    window.makeTimestampsClickable = makeTimestampsClickable;

    // ── Theme switching ───────────────────────────────────────

    function switchTheme(theme) {
        if (!THEMES[theme] || theme === currentTheme) return;

        currentTheme = theme;
        localStorage.setItem('match-coach-theme', theme);
        document.body.setAttribute('data-theme', theme);

        // Update active button
        document.querySelectorAll('.tb-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.theme === theme);
        });

        renderCurrentTheme();
    }

    function renderCurrentTheme() {
        const app = document.getElementById('app');
        const themeConfig = THEMES[currentTheme];

        const renderFn = window[themeConfig.render];
        if (!renderFn) {
            app.innerHTML = `<div class="error-state">
                <div class="error-icon">?</div>
                <div class="error-msg">Theme "${currentTheme}" renderer not loaded.</div>
            </div>`;
            return;
        }

        // Render HTML
        const ctx = buildContext();
        app.innerHTML = renderFn(window.reportData, ctx);

        // Post-render initialization (scroll observers, video players, tabs, etc.)
        const initFn = window[themeConfig.init];
        if (initFn) {
            requestAnimationFrame(() => initFn(window.reportData, ctx));
        }

        // Setup video players
        requestAnimationFrame(setupVideoPlayers);

        // Scroll to top on theme switch
        window.scrollTo(0, 0);
    }

    // ── Video player setup ────────────────────────────────────
    // Any element with class "video-player" and data-src gets
    // a click-to-play overlay.

    function setupVideoPlayers() {
        document.querySelectorAll('.video-player[data-src]').forEach((container, index) => {
            if (container.dataset.initialized) return;
            container.dataset.initialized = 'true';

            const src = container.dataset.src;
            const clipNum = container.dataset.clip; // Get clip number for audio
            const videoId = `vp-video-${index}`;
            const playId = `vp-play-${index}`;
            const currentTimeId = `vp-current-${index}`;
            const durationId = `vp-duration-${index}`;
            const audioId = `vp-audio-${index}`;
            const audioBtnId = `vp-audio-btn-${index}`;

            // Create video element (no native controls)
            const video = document.createElement('video');
            video.id = videoId;
            video.preload = 'metadata';
            video.playsInline = true;
            video.src = src;

            // Create audio element if clip has audio
            let audio = null;
            if (clipNum && window.reportData && window.reportData.clips) {
                const clip = window.reportData.clips.find(c => c.clip_number === parseInt(clipNum));
                if (clip && clip.audio && clip.audio.full) {
                    audio = document.createElement('audio');
                    audio.id = audioId;
                    audio.preload = 'auto';
                    audio.src = STATIC_MODE ? `${API_BASE}/${clip.audio.full.file}` : `${API_BASE}/files/${clip.audio.full.file}`;
                    console.log(`Clip ${clipNum} audio:`, audio.src);
                }
            }

            // Create custom controls (same as overlay)
            const controls = document.createElement('div');
            controls.className = 'vo-controls';

            let controlsHTML = `
                <div class="vo-time">
                    <span id="${currentTimeId}">0:00</span>
                    <span class="vo-time-sep">/</span>
                    <span id="${durationId}">0:00</span>
                </div>
                <button class="vo-ctrl-btn vo-play-btn" title="Play/Pause">
                    <span id="${playId}">▶</span>
                </button>
                <button class="vo-ctrl-btn vo-fullscreen-btn" title="Fullscreen">
                    <span>⛶</span>
                </button>`;

            // Add audio button if clip has audio (next to fullscreen)
            if (audio) {
                controlsHTML += `
                <button id="${audioBtnId}" class="vo-ctrl-btn vo-audio-btn" title="Mute audio">
                    <span id="audio-icon-${index}">🔊</span>
                </button>`;
            }

            controlsHTML += `
                <button class="vo-ctrl-btn vo-download-btn" title="Download">
                    <span>⬇</span>
                </button>`;

            controls.innerHTML = controlsHTML;

            container.appendChild(video);
            if (audio) {
                container.appendChild(audio);
            }
            container.appendChild(controls);

            // Add event listeners
            const playBtn = controls.querySelector('.vo-play-btn');
            const playIcon = document.getElementById(playId);
            const currentTimeEl = document.getElementById(currentTimeId);
            const durationEl = document.getElementById(durationId);
            const fullscreenBtn = controls.querySelector('.vo-fullscreen-btn');
            const downloadBtn = controls.querySelector('.vo-download-btn');

            // Play/Pause
            playBtn.addEventListener('click', () => {
                if (video.paused) {
                    video.play();
                    if (audio && !audio.muted) { // Sync audio if unmuted
                        audio.currentTime = video.currentTime;
                        audio.play().catch(e => console.log('Audio sync failed:', e));
                    }
                    playIcon.textContent = '⏸';
                } else {
                    video.pause();
                    if (audio) audio.pause(); // Pause audio too
                    playIcon.textContent = '▶';
                }
            });

            // Time display
            video.addEventListener('loadedmetadata', () => {
                durationEl.textContent = formatVideoTime(video.duration);
            });

            video.addEventListener('timeupdate', () => {
                currentTimeEl.textContent = formatVideoTime(video.currentTime);
            });

            video.addEventListener('ended', () => {
                playIcon.textContent = '▶';
            });

            // Fullscreen
            fullscreenBtn.addEventListener('click', () => {
                if (!document.fullscreenElement) {
                    if (container.requestFullscreen) {
                        container.requestFullscreen();
                    } else if (container.webkitRequestFullscreen) {
                        container.webkitRequestFullscreen();
                    }
                } else {
                    if (document.exitFullscreen) {
                        document.exitFullscreen();
                    } else if (document.webkitExitFullscreen) {
                        document.webkitExitFullscreen();
                    }
                }
            });

            // Download
            downloadBtn.addEventListener('click', () => {
                const a = document.createElement('a');
                a.href = src;
                a.download = src.split('/').pop() || 'video.mp4';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
            });

            // Audio button (if audio exists)
            if (audio) {
                const audioBtn = document.getElementById(audioBtnId);
                const audioIcon = document.getElementById(`audio-icon-${index}`);

                // Start unmuted (will play with video)
                audio.muted = false;

                audioBtn.addEventListener('click', () => {
                    if (audio.muted) {
                        audio.muted = false;
                        audioIcon.textContent = '🔊';
                        audioBtn.classList.remove('muted');
                        audioBtn.title = 'Mute audio';
                        // If video is playing, play audio too
                        if (!video.paused) {
                            audio.currentTime = video.currentTime;
                            audio.play().catch(e => console.log('Audio play prevented:', e));
                        }
                    } else {
                        audio.muted = true;
                        audioIcon.textContent = '🔇';
                        audioBtn.classList.add('muted');
                        audioBtn.title = 'Unmute audio';
                        audio.pause();
                    }
                });

                // Auto-play audio with video if unmuted
                video.addEventListener('play', () => {
                    if (!audio.muted && audio.paused) {
                        audio.currentTime = video.currentTime; // Sync time
                        audio.play().catch(e => console.log('Audio play prevented:', e));
                    }
                });

                video.addEventListener('pause', () => {
                    // Only pause audio if video was manually paused, not when it naturally ended
                    if (!audio.paused && video.currentTime < video.duration - 0.1) {
                        audio.pause();
                    }
                });

                // When video ends, let audio continue playing
                video.addEventListener('ended', () => {
                    // Don't pause audio - let it finish naturally
                    console.log('Video ended, audio will continue playing');
                });
            }
        });
    }

    // ── Loader ────────────────────────────────────────────────

    function hideLoader() {
        const loader = document.getElementById('loader');
        if (loader) loader.classList.add('hidden');
    }

    function showError(message) {
        hideLoader();
        document.getElementById('app').innerHTML = `
            <div class="error-state">
                <div class="error-icon">!</div>
                <div class="error-msg">${message}</div>
                <button class="error-retry" onclick="location.reload()">Retry</button>
            </div>
        `;
    }

    // ── Init ──────────────────────────────────────────────────

    async function init() {
        if (!SESSION_ID) {
            showError('No session ID found. Open this page via /report/v2/{session_id}');
            return;
        }

        try {
            // Fetch report data
            window.reportData = await fetchReport();

            // Set theme from saved preference (or default)
            document.body.setAttribute('data-theme', currentTheme);
            document.querySelectorAll('.tb-btn').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.theme === currentTheme);
            });

            // Render
            renderCurrentTheme();

            // Hide loader, show theme bar
            hideLoader();
            const bar = document.getElementById('theme-bar');
            if (bar) bar.classList.add('visible');

        } catch (err) {
            console.error('Failed to load report:', err);
            showError(`Could not load report for session "${SESSION_ID}". Make sure processing is complete.`);
        }
    }

    // ── Video Overlay (Bottom popup for timestamp clicks) ────

    window.openVideoOverlay = function(clipNumber, title, description, context = 'full', finalIndex = null) {
        const overlay = document.getElementById('video-overlay');
        const player = document.getElementById('vo-player');
        const audio = document.getElementById('vo-audio');
        const audioBtn = document.getElementById('vo-audio-btn');
        const titleEl = document.getElementById('vo-title');
        const textEl = document.getElementById('vo-text');

        // Find clip data
        const clip = window.reportData.clips.find(c => c.clip_number === clipNumber);
        if (!clip) {
            console.error(`Clip ${clipNumber} not found`);
            return;
        }

        // Set video source
        player.src = clipUrl(clipNumber);
        player.load();

        // Start playing and update play button icon
        player.play()
            .then(() => {
                document.getElementById('vo-play-icon').textContent = '⏸';
            })
            .catch(e => console.log('Autoplay prevented:', e));

        // Set up audio narration based on context
        let audioFile = null;
        let audioSource = 'clip-level';

        // Check if we should use final_analysis audio (for Good Plays/Mistakes sections)
        if (finalIndex !== null && window.reportData.final_analysis && window.reportData.final_analysis.audio) {
            const finalAudio = window.reportData.final_analysis.audio;

            if (context === 'goodplay' && finalAudio.good_plays && finalAudio.good_plays[finalIndex]) {
                audioFile = finalAudio.good_plays[finalIndex].file;
                audioSource = 'final-analysis-goodplay';
                console.log(`Using final analysis good play audio #${finalIndex}:`, audioFile);
            } else if (context === 'mistake' && finalAudio.mistakes && finalAudio.mistakes[finalIndex]) {
                audioFile = finalAudio.mistakes[finalIndex].file;
                audioSource = 'final-analysis-mistake';
                console.log(`Using final analysis mistake audio #${finalIndex}:`, audioFile);
            }
        }

        // Fallback to clip-level audio if no final analysis audio found
        if (!audioFile && clip.audio) {
            let audioContext = context;

            // Fallback: if specific context audio doesn't exist, try 'full'
            if (!clip.audio[context] && clip.audio.full) {
                console.log(`No ${context} audio, falling back to full audio`);
                audioContext = 'full';
            }

            if (clip.audio[audioContext]) {
                audioFile = clip.audio[audioContext].file;
                audioSource = `clip-level-${audioContext}`;
                console.log(`Using clip-level ${audioContext} audio:`, audioFile);
            }
        }

        if (audioFile) {
            const audioUrl = STATIC_MODE ? `${API_BASE}/${audioFile}` : `${API_BASE}/files/${audioFile}`;
            console.log(`Loading audio from ${audioSource}:`, audioUrl);

            audio.src = audioUrl;
            audio.load();

            // Auto-play audio when video plays
            audio.play()
                .then(() => console.log('Audio playing'))
                .catch(e => console.log('Audio autoplay prevented:', e));

            // Show audio button and unmute by default
            audioBtn.style.display = 'flex';
            audio.muted = false;
            audioBtn.classList.remove('muted');

            // Sync audio with video play/pause
            player.addEventListener('play', () => audio.play().catch(() => {}));
            player.addEventListener('pause', () => {
                // Only pause audio if video was manually paused, not when it naturally ended
                if (player.currentTime < player.duration - 0.1) {
                    audio.pause();
                }
            });
        } else {
            // No audio available at all, hide button
            console.log('No audio available for clip', clipNumber);
            audioBtn.style.display = 'none';
            audio.src = '';
        }

        // Set title and description
        titleEl.textContent = title || `Clip ${clipNumber} - ${formatTime(clip.start_time)}-${formatTime(clip.end_time)}`;
        textEl.innerHTML = description || `
            <p><strong>Situation:</strong> ${clip.situation || 'N/A'}</p>
            ${clip.good_play ? `<p><strong>Good Play:</strong> ${clip.good_play}</p>` : ''}
            ${clip.mistake ? `<p><strong>Mistake:</strong> ${clip.mistake}</p>` : ''}
            ${clip.tip ? `<p><strong>Tip:</strong> ${clip.tip}</p>` : ''}
        `;

        // Show overlay
        overlay.classList.add('visible');
    };

    window.closeVideoOverlay = function() {
        const overlay = document.getElementById('video-overlay');
        const player = document.getElementById('vo-player');
        const audio = document.getElementById('vo-audio');

        // Hide overlay
        overlay.classList.remove('visible');

        // Pause and reset video
        player.pause();
        player.currentTime = 0;

        // Reset play icon
        document.getElementById('vo-play-icon').textContent = '▶';

        // Pause and reset audio
        audio.pause();
        audio.currentTime = 0;
    };

    window.toggleAudio = function() {
        const audio = document.getElementById('vo-audio');
        const audioBtn = document.getElementById('vo-audio-btn');
        const audioIcon = document.getElementById('vo-audio-icon');

        if (audio.muted) {
            audio.muted = false;
            audioIcon.textContent = '🔊';
            audioBtn.classList.remove('muted');
            audioBtn.title = 'Mute audio narration';
        } else {
            audio.muted = true;
            audioIcon.textContent = '🔇';
            audioBtn.classList.add('muted');
            audioBtn.title = 'Unmute audio narration';
        }
    };

    // ── Custom Video Controls ─────────────────────────────────

    window.toggleVideoPlay = function() {
        const player = document.getElementById('vo-player');
        const playIcon = document.getElementById('vo-play-icon');

        if (player.paused) {
            player.play();
            playIcon.textContent = '⏸';
        } else {
            player.pause();
            playIcon.textContent = '▶';
        }
    };

    window.toggleFullscreen = function() {
        const videoContainer = document.querySelector('.vo-video');

        if (!document.fullscreenElement) {
            if (videoContainer.requestFullscreen) {
                videoContainer.requestFullscreen();
            } else if (videoContainer.webkitRequestFullscreen) {
                videoContainer.webkitRequestFullscreen();
            }
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            }
        }
    };

    window.downloadVideo = function() {
        const player = document.getElementById('vo-player');
        const videoUrl = player.src;

        // Extract filename from URL
        const urlParts = videoUrl.split('/');
        const filename = urlParts[urlParts.length - 1] || 'clip.mp4';

        // Create temporary download link
        const a = document.createElement('a');
        a.href = videoUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    // Update time display as video plays
    function formatVideoTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    // Listen for video time updates
    document.addEventListener('DOMContentLoaded', () => {
        const player = document.getElementById('vo-player');
        const currentTimeEl = document.getElementById('vo-current-time');
        const durationEl = document.getElementById('vo-duration');

        player.addEventListener('loadedmetadata', () => {
            durationEl.textContent = formatVideoTime(player.duration);
        });

        player.addEventListener('timeupdate', () => {
            currentTimeEl.textContent = formatVideoTime(player.currentTime);
        });

        // Reset play icon when video ends
        player.addEventListener('ended', () => {
            document.getElementById('vo-play-icon').textContent = '▶';
        });
    });

    // Close overlay on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            window.closeVideoOverlay();
        }
    });

    // ── Theme bar click handlers ──────────────────────────────
    document.querySelectorAll('.tb-btn[data-theme]').forEach(btn => {
        btn.addEventListener('click', () => switchTheme(btn.dataset.theme));
    });

    // ── Boot ──────────────────────────────────────────────────
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
