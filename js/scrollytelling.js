/**
 * Scrollytelling Theme - Match Coach Report
 *
 * Full-viewport story sections you scroll through like a presentation.
 * Big grade letter hero, zigzag clip layout (video LEFT / text RIGHT
 * alternating), "Scroll to explore" hint, dark theme.
 *
 * Exports two globals:
 *   window.renderScrollytelling(report, ctx) -> HTML string
 *   window.initScrollytelling(report, ctx)   -> post-render setup
 */

// ── Render ──────────────────────────────────────────────────

window.renderScrollytelling = function (report, ctx) {
    var fa = report.final_analysis || {};
    var clips = report.clips || [];
    var config = report.config || {};
    var timeline = fa.timeline || {};
    var goodPlays = fa.good_plays || [];
    var mistakes = fa.mistakes || [];
    var missedOpps = fa.missed_opportunities || [];
    var tips = fa.next_match_tips || [];
    var grade = fa.grade || '?';
    var gradeReason = fa.grade_reason || '';
    var matchResult = fa.match_result || '';
    var primaryFocus = fa.primary_focus || '';
    var gameName = report.game_name || 'Game';
    var duration = report.duration_seconds || 0;
    var totalFrames = report.total_frames || 0;

    var html = '';

    // ── SLIDE 1: HERO / GRADE ──────────────────────────────
    html += '<div class="st-slide st-hero">';
    html += '  <div class="st-slide-inner st-fade-in">';
    html += '    <div class="st-hero-kicker">Match Report</div>';
    html += '    <div class="st-hero-grade">' + escHtml(grade) + '</div>';
    html += '    <div class="st-hero-title">' + escHtml(gradeReason) + '</div>';
    html += '    <div class="st-hero-sub">' + escHtml(fa.grade_reason ? '' : 'Your match performance at a glance.') + '</div>';
    html += '    <div class="st-hero-chips">';
    if (matchResult) {
        html += '      <span class="st-chip st-chip--result">' + escHtml(matchResult) + '</span>';
    }
    html += '      <span class="st-chip st-chip--game">' + escHtml(gameName) + '</span>';
    html += '      <span class="st-chip st-chip--time">' + escHtml(ctx.formatDuration(duration)) + '</span>';
    html += '    </div>';
    html += '  </div>';
    html += '  <div class="st-scroll-hint" id="st-scroll-hint">';
    html += '    <span>Scroll to explore</span>';
    html += '    <div class="st-scroll-arrow"></div>';
    html += '  </div>';
    html += '</div>';

    // ── SLIDE 2: PRIMARY FOCUS ─────────────────────────────
    if (primaryFocus) {
        html += '<div class="st-slide st-focus">';
        html += '  <div class="st-slide-inner st-fade-in">';
        html += '    <div class="st-focus-label">Your #1 Priority</div>';
        html += '    <div class="st-focus-text">' + escHtml(primaryFocus) + '</div>';
        html += '  </div>';
        html += '</div>';
    }

    // ── SLIDE 3: TIMELINE ──────────────────────────────────
    if (timeline.early || timeline.mid || timeline.late) {
        html += '<div class="st-slide">';
        html += '  <div class="st-slide-inner st-fade-in">';
        html += '    <div class="st-timeline-title">Match Timeline</div>';
        html += '    <div class="st-tl-track">';
        if (timeline.early) {
            html += '      <div class="st-tl-node st-tl-node--early">';
            html += '        <div class="st-tl-label">Early Game</div>';
            html += '        <div class="st-tl-text">' + escHtml(timeline.early) + '</div>';
            html += '      </div>';
        }
        if (timeline.mid) {
            html += '      <div class="st-tl-node st-tl-node--mid">';
            html += '        <div class="st-tl-label">Mid Game</div>';
            html += '        <div class="st-tl-text">' + escHtml(timeline.mid) + '</div>';
            html += '      </div>';
        }
        if (timeline.late) {
            html += '      <div class="st-tl-node st-tl-node--late">';
            html += '        <div class="st-tl-label">Late Game</div>';
            html += '        <div class="st-tl-text">' + escHtml(timeline.late) + '</div>';
            html += '      </div>';
        }
        html += '    </div>';
        html += '  </div>';
        html += '</div>';
    }

    // ── SLIDE 4: GOOD PLAYS & MISTAKES ─────────────────────
    if (goodPlays.length > 0 || mistakes.length > 0) {
        html += '<div class="st-slide">';
        html += '  <div class="st-slide-inner st-fade-in">';
        html += '    <div class="st-plays-split">';

        // Good plays column
        html += '      <div class="st-plays-col st-plays-col--good">';
        html += '        <h2>Best Plays</h2>';
        if (goodPlays.length > 0) {
            goodPlays.forEach(function (play, i) {
                html += '        <div class="st-plays-item">';
                html += '          <div class="st-plays-num">' + (i + 1) + '</div>';
                html += '          <div class="st-plays-text">' + window.makeTimestampsClickable(play, 10, 'goodplay', i) + '</div>';
                html += '        </div>';
            });
        } else {
            html += '        <div class="st-plays-text" style="color:var(--st-text3)">No highlights recorded</div>';
        }
        html += '      </div>';

        // Mistakes column
        html += '      <div class="st-plays-col st-plays-col--bad">';
        html += '        <h2>Critical Mistakes</h2>';
        if (mistakes.length > 0) {
            mistakes.forEach(function (mistake, i) {
                html += '        <div class="st-plays-item">';
                html += '          <div class="st-plays-num">' + (i + 1) + '</div>';
                html += '          <div class="st-plays-text">' + window.makeTimestampsClickable(mistake, 10, 'mistake', i) + '</div>';
                html += '        </div>';
            });
        } else {
            html += '        <div class="st-plays-text" style="color:var(--st-text3)">No critical mistakes detected</div>';
        }
        html += '      </div>';

        html += '    </div>';
        html += '  </div>';
        html += '</div>';
    }

    // ── SLIDE 4b: MISSED OPPORTUNITIES ─────────────────────
    if (missedOpps.length > 0) {
        html += '<div class="st-slide">';
        html += '  <div class="st-slide-inner st-fade-in">';
        html += '    <div class="st-missed-title">Missed Opportunities</div>';
        html += '    <div class="st-missed-list">';
        missedOpps.forEach(function (opp, i) {
            html += '      <div class="st-missed-item">';
            html += '        <div class="st-missed-icon">' + (i + 1) + '</div>';
            html += '        <div class="st-missed-text">' + window.makeTimestampsClickable(opp) + '</div>';
            html += '      </div>';
        });
        html += '    </div>';
        html += '  </div>';
        html += '</div>';
    }

    // ── SLIDE 5: IMPROVEMENT TIPS ──────────────────────────
    if (tips.length > 0) {
        html += '<div class="st-slide st-tips">';
        html += '  <div class="st-slide-inner st-fade-in">';
        html += '    <div class="st-tips-label">Improvement Plan</div>';
        html += '    <div class="st-tips-grid">';
        tips.forEach(function (tip, i) {
            html += '      <div class="st-tip-card">';
            html += '        <div class="st-tip-num">' + padNum(i + 1) + '</div>';
            html += '        <div class="st-tip-text">' + window.makeTimestampsClickable(tip) + '</div>';
            html += '      </div>';
        });
        html += '    </div>';
        html += '  </div>';
        html += '</div>';
    }

    // ── SLIDE 6: CLIP-BY-CLIP ANALYSIS ─────────────────────
    if (clips.length > 0) {
        html += '<div class="st-slide st-clips">';
        html += '  <div class="st-slide-inner">';
        html += '    <div class="st-clips-title st-fade-in">Clip-by-Clip Analysis</div>';
        html += '    <div class="st-clip-stream">';

        clips.forEach(function (clip, i) {
            var isReverse = i % 2 === 1;
            var rowClass = 'st-clip-row' + (isReverse ? ' st-clip-row--reverse' : '');
            var clipNum = clip.clip_number || (i + 1);
            var typeClass = getTypeClass(clip.type);
            var timeRange = ctx.formatTime(clip.start_time || 0) + ' - ' + ctx.formatTime(clip.end_time || 0);

            html += '      <div class="' + rowClass + ' st-fade-in">';

            // Video side
            html += '        <div class="st-clip-video">';
            html += '          <span class="st-clip-badge">#' + clipNum + '</span>';
            html += '          <div class="video-player" data-src="' + escAttr(ctx.clipUrl(clipNum)) + '"></div>';
            html += '          <span class="st-clip-time">' + escHtml(timeRange) + '</span>';
            html += '        </div>';

            // Text side
            html += '        <div class="st-clip-text">';
            html += '          <div class="st-clip-type ' + typeClass + '">' + escHtml(clip.type || 'analysis') + '</div>';
            html += '          <div class="st-clip-situation">' + escHtml(clip.situation || '') + '</div>';

            if (clip.good_play) {
                html += '          <div class="st-clip-good">' + escHtml(clip.good_play) + '</div>';
            }
            if (clip.mistake) {
                html += '          <div class="st-clip-mistake">' + escHtml(clip.mistake) + '</div>';
            }
            if (clip.tip) {
                html += '          <div class="st-clip-tip">' + escHtml(clip.tip) + '</div>';
            }

            html += '        </div>';
            html += '      </div>';
        });

        html += '    </div>';
        html += '  </div>';
        html += '</div>';
    }

    // ── SLIDE 7: FULL MATCH VIDEO ──────────────────────────
    html += '<div class="st-slide st-fullvideo">';
    html += '  <div class="st-slide-inner st-fade-in">';
    html += '    <div class="st-fullvideo-title">Full Match Recording</div>';
    html += '    <div class="st-fullvideo-player">';
    html += '      <div class="video-player" data-src="' + escAttr(ctx.fullVideoUrl()) + '"></div>';
    html += '    </div>';
    html += '    <div class="st-fullvideo-meta">';
    html += escHtml(ctx.formatDuration(duration));
    if (totalFrames) {
        html += ' &middot; ' + totalFrames + ' frames';
    }
    if (config.deep_interval) {
        html += ' &middot; ' + config.deep_interval + 's capture';
    }
    html += '    </div>';
    html += '  </div>';
    html += '</div>';

    // ── FOOTER ─────────────────────────────────────────────
    html += '<div class="st-footer">';
    html += '  Match Coach Report &middot; Powered by Gemini AI';
    if (report.session_id) {
        html += ' &middot; Session ' + escHtml(report.session_id);
    }
    html += '</div>';

    return html;
};

// ── Post-render Init ────────────────────────────────────────

window.initScrollytelling = function (report, ctx) {
    // 1. IntersectionObserver for fade-in animations
    var fadeEls = document.querySelectorAll('.st-fade-in');

    if ('IntersectionObserver' in window && fadeEls.length > 0) {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('st-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.15,
            rootMargin: '0px 0px -60px 0px'
        });

        fadeEls.forEach(function (el) {
            observer.observe(el);
        });
    } else {
        // Fallback: show all immediately if no IntersectionObserver
        fadeEls.forEach(function (el) {
            el.classList.add('st-visible');
        });
    }

    // 2. Hide scroll-hint after first scroll
    var scrollHint = document.getElementById('st-scroll-hint');
    if (scrollHint) {
        var onScroll = function () {
            if (window.scrollY > 80) {
                scrollHint.classList.add('st-hidden');
                window.removeEventListener('scroll', onScroll);
            }
        };
        window.addEventListener('scroll', onScroll, { passive: true });
    }
};

// ── Private helpers ─────────────────────────────────────────

function escHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function escAttr(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;');
}

function padNum(n) {
    return n < 10 ? '0' + n : String(n);
}

function getTypeClass(type) {
    if (!type) return 'st-clip-type--default';
    var t = type.toLowerCase();
    if (t === 'combat') return 'st-clip-type--combat';
    if (t === 'tactical') return 'st-clip-type--tactical';
    if (t === 'mistake') return 'st-clip-type--mistake';
    return 'st-clip-type--default';
}
