/**
 * Split Screen Theme - Match Coach Report
 *
 * Two-panel layout: sticky video player (left) + scrollable analysis (right).
 * Exposes two globals: renderSplitScreen(report, ctx) and initSplitScreen(report, ctx).
 */

/* ── Render function ──────────────────────────────────────────── */

window.renderSplitScreen = function (report, ctx) {
    'use strict';

    var fa = report.final_analysis || {};
    var clips = report.clips || [];
    var timeline = fa.timeline || {};
    var goodPlays = fa.good_plays || [];
    var mistakes = fa.mistakes || [];
    var missedOpps = fa.missed_opportunities || [];
    var tips = fa.next_match_tips || [];
    var config = report.config || {};

    // ── Helpers ──────────────────────────────────────────────

    function esc(str) {
        if (!str) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function typeClass(type) {
        var t = (type || '').toLowerCase();
        if (t === 'combat') return 'ss-combat';
        if (t === 'mistake') return 'ss-mistake';
        if (t === 'tactical') return 'ss-tactical';
        return 'ss-default';
    }

    function gradeColor(grade) {
        if (!grade) return '';
        var g = grade.charAt(0).toUpperCase();
        if (g === 'A') return 'ss-green';
        if (g === 'B') return 'ss-amber';
        return 'ss-red';
    }

    function perfColor(pct) {
        if (pct >= 70) return 'ss-green';
        if (pct >= 50) return 'ss-amber';
        return 'ss-red';
    }

    // ── Build clip thumbnails ───────────────────────────────

    var thumbsHtml = '';

    // "ALL" thumbnail for full video
    thumbsHtml += '<button class="ss-clip-thumb ss-active" data-clip="full">' +
        '<span class="ss-ct-num">ALL</span>' +
        '</button>';

    for (var i = 0; i < clips.length; i++) {
        var c = clips[i];
        var startStr = ctx.formatTime(c.start_time || 0);
        var endStr = ctx.formatTime(c.end_time || 0);
        thumbsHtml += '<button class="ss-clip-thumb" data-clip="' + c.clip_number + '">' +
            '<span class="ss-ct-num">' + c.clip_number + '</span>' +
            '<span class="ss-ct-time">' + esc(startStr) + '</span>' +
            '<span class="ss-ct-type ' + typeClass(c.type) + '"></span>' +
            '</button>';
    }

    // ── Build stats grid ────────────────────────────────────

    var duration = ctx.formatDuration(report.duration_seconds || 0);
    var totalFrames = report.total_frames || 0;
    var clipsCount = report.clips_analyzed || clips.length;

    var statsHtml = '<div class="ss-stats-grid">' +
        '<div class="ss-sg-item"><div class="ss-sg-val">' + esc(duration) + '</div><div class="ss-sg-label">Duration</div></div>' +
        '<div class="ss-sg-item"><div class="ss-sg-val">' + totalFrames + '</div><div class="ss-sg-label">Frames</div></div>' +
        '<div class="ss-sg-item"><div class="ss-sg-val">' + clipsCount + '</div><div class="ss-sg-label">Clips</div></div>' +
        '</div>';

    // ── Build performance bars ──────────────────────────────
    // Derive approximate performance metrics from the report data

    var perfBars = '';
    var goodCount = goodPlays.length;
    var mistakeCount = mistakes.length;
    var totalPlays = goodCount + mistakeCount || 1;

    var goodPct = Math.round((goodCount / totalPlays) * 100);
    var mistakePct = Math.round((mistakeCount / totalPlays) * 100);
    var overallPct = Math.min(100, Math.max(0, goodPct));

    // If we have specific clip types, compute type ratios
    var typeCounts = { tactical: 0, combat: 0, mistake: 0, other: 0 };
    for (var ti = 0; ti < clips.length; ti++) {
        var ct = (clips[ti].type || '').toLowerCase();
        if (ct === 'tactical') typeCounts.tactical++;
        else if (ct === 'combat') typeCounts.combat++;
        else if (ct === 'mistake') typeCounts.mistake++;
        else typeCounts.other++;
    }
    var clipsTotal = clips.length || 1;
    var tacticalPct = Math.round((typeCounts.tactical / clipsTotal) * 100);
    var decisionPct = Math.max(20, Math.min(95, 100 - Math.round((typeCounts.mistake / clipsTotal) * 100)));

    var metrics = [
        { label: 'Good Plays', pct: goodPct },
        { label: 'Decision Making', pct: decisionPct },
        { label: 'Tactical Play', pct: tacticalPct },
    ];

    for (var mi = 0; mi < metrics.length; mi++) {
        var m = metrics[mi];
        var color = perfColor(m.pct);
        perfBars += '<div class="ss-perf-row">' +
            '<div class="ss-perf-header">' +
            '<span class="ss-perf-label">' + esc(m.label) + '</span>' +
            '<span class="ss-perf-value ' + color + '">' + m.pct + '%</span>' +
            '</div>' +
            '<div class="ss-perf-bar"><div class="ss-perf-fill ' + color + '" style="width:0%" data-target="' + m.pct + '"></div></div>' +
            '</div>';
    }

    // ── Build focus section ─────────────────────────────────

    var focusHtml = '';
    if (fa.primary_focus) {
        focusHtml = '<div class="ss-section">' +
            '<div class="ss-s-head ss-focus"><span class="ss-dot"></span> Focus Next Match</div>' +
            '<div class="ss-s-body"><div class="ss-s-big-text">' + esc(fa.primary_focus) + '</div></div>' +
            '</div>';
    }

    // ── Build timeline section ──────────────────────────────

    var timelineHtml = '';
    if (timeline.early || timeline.mid || timeline.late) {
        timelineHtml = '<div class="ss-section">' +
            '<div class="ss-s-head ss-accent"><span class="ss-dot"></span> Timeline</div>' +
            '<div class="ss-s-body"><div class="ss-tl-row">';

        if (timeline.early) {
            timelineHtml += '<div class="ss-tl-bar-item ss-early"><div class="ss-bar-label">Early</div><div class="ss-bar-text">' + esc(timeline.early) + '</div></div>';
        }
        if (timeline.mid) {
            timelineHtml += '<div class="ss-tl-bar-item ss-mid"><div class="ss-bar-label">Mid</div><div class="ss-bar-text">' + esc(timeline.mid) + '</div></div>';
        }
        if (timeline.late) {
            timelineHtml += '<div class="ss-tl-bar-item ss-late"><div class="ss-bar-label">Late</div><div class="ss-bar-text">' + esc(timeline.late) + '</div></div>';
        }

        timelineHtml += '</div></div></div>';
    }

    // ── Build list sections (good plays, mistakes, missed, tips) ──

    function buildListSection(title, headClass, itemClass, items, context) {
        if (!items || items.length === 0) return '';
        context = context || 'full';
        var html = '<div class="ss-section">' +
            '<div class="ss-s-head ' + headClass + '"><span class="ss-dot"></span> ' + esc(title) + '</div>' +
            '<div class="ss-s-body">';
        for (var li = 0; li < items.length; li++) {
            var finalIndex = (context === 'goodplay' || context === 'mistake') ? li : null;
            html += '<div class="ss-s-item ' + itemClass + '">' + window.makeTimestampsClickable(items[li], 10, context, finalIndex) + '</div>';
        }
        html += '</div></div>';
        return html;
    }

    var goodPlaysHtml = buildListSection('Best Plays', 'ss-green', 'ss-green', goodPlays, 'goodplay');
    var mistakesHtml = buildListSection('Mistakes', 'ss-red', 'ss-red', mistakes, 'mistake');
    var missedHtml = buildListSection('Missed Opportunities', 'ss-amber', 'ss-amber', missedOpps, 'full');
    var tipsHtml = buildListSection('Tips for Next Match', 'ss-accent', 'ss-accent', tips, 'full');

    // ── Build clip detail cards ─────────────────────────────

    var clipCardsHtml = '';
    for (var ci = 0; ci < clips.length; ci++) {
        var clip = clips[ci];
        var tc = typeClass(clip.type);
        var startTime = ctx.formatTime(clip.start_time || 0);
        var endTime = ctx.formatTime(clip.end_time || 0);

        clipCardsHtml += '<div class="ss-clip-detail" data-clip-card="' + clip.clip_number + '">' +
            '<div class="ss-cd-head">' +
            '<div>' +
            '<span class="ss-cd-num">Clip #' + clip.clip_number + '</span>' +
            '<span class="ss-cd-time">' + esc(startTime) + ' - ' + esc(endTime) + '</span>' +
            '</div>' +
            '<span class="ss-cd-tag ' + tc + '">' + esc(clip.type || 'clip') + '</span>' +
            '</div>' +
            '<div class="ss-cd-body">';

        if (clip.situation) {
            clipCardsHtml += '<div class="ss-cd-sit">' + esc(clip.situation) + '</div>';
        }

        if (clip.good_play) {
            clipCardsHtml += '<div class="ss-cd-detail"><span class="ss-cd-badge ss-good">+</span> ' + esc(clip.good_play) + '</div>';
        }

        if (clip.mistake) {
            clipCardsHtml += '<div class="ss-cd-detail"><span class="ss-cd-badge ss-bad">-</span> ' + esc(clip.mistake) + '</div>';
        }

        if (clip.tip) {
            clipCardsHtml += '<div class="ss-cd-tip">' + esc(clip.tip) + '</div>';
        }

        clipCardsHtml += '</div></div>';
    }

    // ── Build game name + date for header ───────────────────

    var gameName = report.game_name || 'Game';
    var sessionId = report.session_id || ctx.sessionId || '';

    // ── Assemble full layout ────────────────────────────────

    var html = '<div class="ss-layout">' +

        // LEFT PANEL
        '<div class="ss-left-panel">' +

        // Header
        '<div class="ss-lp-header">' +
        '<div class="ss-lp-brand">Match Coach</div>' +
        '<div class="ss-lp-meta">' + esc(gameName) + '</div>' +
        '</div>' +

        // Video area
        '<div class="ss-video-area">' +
        '<div class="ss-main-player">' +
        '<video id="ss-main-video" preload="metadata" playsinline></video>' +
        '<div class="ss-now-playing">Full Match</div>' +
        '<div class="ss-play-btn" id="ss-play-btn"></div>' +
        '<div class="ss-vid-time" id="ss-vid-time">' + esc(ctx.formatDuration(report.duration_seconds || 0)) + '</div>' +
        '</div>' +
        '</div>' +

        // Clip strip
        '<div class="ss-clip-strip-wrapper">' +
        '<div class="ss-clip-strip-label">Clips</div>' +
        '<div class="ss-clip-strip" id="ss-clip-strip">' +
        thumbsHtml +
        '</div>' +
        '</div>' +

        // Grade strip
        '<div class="ss-grade-strip">' +
        '<div class="ss-gs-letter">' + esc(fa.grade || '?') + '</div>' +
        '<div class="ss-gs-info">' +
        '<div class="ss-gs-result">' + esc(fa.match_result || '') + '</div>' +
        '<div class="ss-gs-reason">' + esc(fa.grade_reason || '') + '</div>' +
        '</div>' +
        '</div>' +

        '</div>' +
        // END LEFT PANEL

        // RIGHT PANEL
        '<div class="ss-right-panel" id="ss-right-panel">' +
        '<div class="ss-right-content">' +

        // Tabs
        '<div class="ss-tabs">' +
        '<button class="ss-tab ss-active" data-ss-tab="overview">Overview</button>' +
        '<button class="ss-tab" data-ss-tab="clips">Clips (' + clips.length + ')</button>' +
        '</div>' +

        // Overview panel
        '<div class="ss-panel ss-active" id="ss-panel-overview">' +
        statsHtml +
        focusHtml +
        '<div class="ss-section">' +
        '<div class="ss-s-head ss-accent"><span class="ss-dot"></span> Match Performance</div>' +
        '<div class="ss-s-body">' + perfBars + '</div>' +
        '</div>' +
        timelineHtml +
        goodPlaysHtml +
        mistakesHtml +
        missedHtml +
        tipsHtml +
        '</div>' +

        // Clips panel
        '<div class="ss-panel" id="ss-panel-clips">' +
        clipCardsHtml +
        '</div>' +

        '</div>' +
        '</div>' +
        // END RIGHT PANEL

        '</div>';
    // END LAYOUT

    return html;
};


/* ── Init function ────────────────────────────────────────────── */

window.initSplitScreen = function (report, ctx) {
    'use strict';

    var clips = report.clips || [];

    // ── References ──────────────────────────────────────────

    var video = document.getElementById('ss-main-video');
    var playBtn = document.getElementById('ss-play-btn');
    var nowPlaying = document.querySelector('.ss-now-playing');
    var vidTime = document.getElementById('ss-vid-time');
    var clipStrip = document.getElementById('ss-clip-strip');
    var rightPanel = document.getElementById('ss-right-panel');

    if (!video) return;

    // ── State ───────────────────────────────────────────────

    var currentClip = 'full';

    // ── Load full video initially ───────────────────────────

    video.src = ctx.fullVideoUrl();

    // ── Play button ─────────────────────────────────────────

    if (playBtn) {
        playBtn.addEventListener('click', function () {
            if (video.paused) {
                video.play();
            } else {
                video.pause();
            }
        });
    }

    video.addEventListener('play', function () {
        if (playBtn) playBtn.classList.add('ss-hidden');
    });

    video.addEventListener('pause', function () {
        if (playBtn) playBtn.classList.remove('ss-hidden');
    });

    video.addEventListener('ended', function () {
        if (playBtn) playBtn.classList.remove('ss-hidden');
    });

    // Update time display
    video.addEventListener('timeupdate', function () {
        if (vidTime && !isNaN(video.duration)) {
            var current = Math.floor(video.currentTime);
            var total = Math.floor(video.duration);
            vidTime.textContent = formatTimeDisplay(current) + ' / ' + formatTimeDisplay(total);
        }
    });

    video.addEventListener('loadedmetadata', function () {
        if (vidTime && !isNaN(video.duration)) {
            vidTime.textContent = formatTimeDisplay(Math.floor(video.duration));
        }
    });

    function formatTimeDisplay(sec) {
        var m = Math.floor(sec / 60);
        var s = sec % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
    }

    // ── Clip thumbnail click handlers ───────────────────────

    function switchClip(clipId) {
        currentClip = clipId;

        // Update active thumbnail
        var thumbs = clipStrip.querySelectorAll('.ss-clip-thumb');
        for (var i = 0; i < thumbs.length; i++) {
            var thumb = thumbs[i];
            if (thumb.dataset.clip === String(clipId)) {
                thumb.classList.add('ss-active');
            } else {
                thumb.classList.remove('ss-active');
            }
        }

        // Switch video source
        if (clipId === 'full') {
            video.src = ctx.fullVideoUrl();
            if (nowPlaying) nowPlaying.textContent = 'Full Match';
        } else {
            video.src = ctx.clipUrl(clipId);
            if (nowPlaying) nowPlaying.textContent = 'Clip #' + clipId;
        }

        // Show play button, load new source
        if (playBtn) playBtn.classList.remove('ss-hidden');
        video.load();

        // Highlight matching clip card on the right
        highlightClipCard(clipId);
    }

    if (clipStrip) {
        clipStrip.addEventListener('click', function (e) {
            var thumb = e.target.closest('.ss-clip-thumb');
            if (!thumb) return;
            var clipId = thumb.dataset.clip;
            switchClip(clipId);

            // If clicking a numbered clip, switch to clips tab and scroll to card
            if (clipId !== 'full') {
                activateTab('clips');
                scrollToClipCard(clipId);
            }
        });
    }

    // ── Tab switching ───────────────────────────────────────

    function activateTab(tabName) {
        var tabs = document.querySelectorAll('.ss-tab');
        var panels = document.querySelectorAll('.ss-panel');

        for (var i = 0; i < tabs.length; i++) {
            if (tabs[i].dataset.ssTab === tabName) {
                tabs[i].classList.add('ss-active');
            } else {
                tabs[i].classList.remove('ss-active');
            }
        }

        for (var j = 0; j < panels.length; j++) {
            if (panels[j].id === 'ss-panel-' + tabName) {
                panels[j].classList.add('ss-active');
            } else {
                panels[j].classList.remove('ss-active');
            }
        }
    }

    var tabButtons = document.querySelectorAll('.ss-tab');
    for (var ti = 0; ti < tabButtons.length; ti++) {
        tabButtons[ti].addEventListener('click', function () {
            activateTab(this.dataset.ssTab);
        });
    }

    // ── Highlight clip card ─────────────────────────────────

    function highlightClipCard(clipNum) {
        var cards = document.querySelectorAll('.ss-clip-detail');
        for (var i = 0; i < cards.length; i++) {
            if (cards[i].dataset.clipCard === String(clipNum)) {
                cards[i].classList.add('ss-highlight');
            } else {
                cards[i].classList.remove('ss-highlight');
            }
        }
    }

    // ── Scroll to clip card ─────────────────────────────────

    function scrollToClipCard(clipNum) {
        var card = document.querySelector('.ss-clip-detail[data-clip-card="' + clipNum + '"]');
        if (card && rightPanel) {
            // Small delay to let tab switch render
            setTimeout(function () {
                var panelRect = rightPanel.getBoundingClientRect();
                var cardRect = card.getBoundingClientRect();
                var scrollTarget = rightPanel.scrollTop + (cardRect.top - panelRect.top) - 80;
                rightPanel.scrollTo({ top: scrollTarget, behavior: 'smooth' });
            }, 50);
        }
    }

    // ── Click clip card to switch video ─────────────────────

    var clipCards = document.querySelectorAll('.ss-clip-detail');
    for (var ci = 0; ci < clipCards.length; ci++) {
        clipCards[ci].addEventListener('click', function () {
            var clipNum = this.dataset.clipCard;
            if (clipNum) {
                switchClip(clipNum);
            }
        });
        // Set pointer cursor to indicate clickability
        clipCards[ci].style.cursor = 'pointer';
    }

    // ── Scroll-based clip highlighting ──────────────────────
    // When a clip card scrolls into view on the right panel,
    // highlight the corresponding thumbnail on the left.

    if (rightPanel && clips.length > 0) {
        var scrollTimeout = null;

        rightPanel.addEventListener('scroll', function () {
            if (scrollTimeout) return;
            scrollTimeout = setTimeout(function () {
                scrollTimeout = null;
                detectVisibleClipCard();
            }, 100);
        });
    }

    function detectVisibleClipCard() {
        if (!rightPanel) return;

        var clipsPanel = document.getElementById('ss-panel-clips');
        if (!clipsPanel || !clipsPanel.classList.contains('ss-active')) return;

        var cards = clipsPanel.querySelectorAll('.ss-clip-detail');
        if (cards.length === 0) return;

        var panelRect = rightPanel.getBoundingClientRect();
        var panelMid = panelRect.top + panelRect.height * 0.4;
        var closestCard = null;
        var closestDist = Infinity;

        for (var i = 0; i < cards.length; i++) {
            var rect = cards[i].getBoundingClientRect();
            var cardMid = rect.top + rect.height / 2;
            var dist = Math.abs(cardMid - panelMid);
            if (dist < closestDist) {
                closestDist = dist;
                closestCard = cards[i];
            }
        }

        if (closestCard) {
            var visibleClipNum = closestCard.dataset.clipCard;

            // Highlight thumbnail
            var thumbs = document.querySelectorAll('.ss-clip-thumb');
            for (var j = 0; j < thumbs.length; j++) {
                if (thumbs[j].dataset.clip === visibleClipNum) {
                    thumbs[j].classList.add('ss-active');
                } else {
                    thumbs[j].classList.remove('ss-active');
                }
            }

            // Scroll thumbnail into view if needed
            var activeThumb = document.querySelector('.ss-clip-thumb[data-clip="' + visibleClipNum + '"]');
            if (activeThumb && clipStrip) {
                var stripRect = clipStrip.getBoundingClientRect();
                var thumbRect = activeThumb.getBoundingClientRect();
                if (thumbRect.left < stripRect.left || thumbRect.right > stripRect.right) {
                    activeThumb.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
                }
            }
        }
    }

    // ── Animate performance bars on load ────────────────────

    setTimeout(function () {
        var fills = document.querySelectorAll('.ss-perf-fill');
        for (var i = 0; i < fills.length; i++) {
            var target = fills[i].dataset.target;
            if (target) {
                fills[i].style.width = target + '%';
            }
        }
    }, 200);
};
