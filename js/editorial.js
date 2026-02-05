/**
 * Editorial Theme - Dark magazine / editorial layout
 *
 * Exports two globals:
 *   window.renderEditorial(report, ctx) -> HTML string
 *   window.initEditorial(report, ctx)   -> post-render setup
 */

window.renderEditorial = function (report, ctx) {
    'use strict';

    var fa = report.final_analysis || {};
    var clips = report.clips || [];
    var timeline = fa.timeline || {};
    var config = report.config || {};
    var goodPlays = fa.good_plays || [];
    var mistakes = fa.mistakes || [];
    var missed = fa.missed_opportunities || [];
    var tips = fa.next_match_tips || [];

    // ── Helper: sanitize text for safe insertion ──────────
    function esc(str) {
        if (!str) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    // ── Helper: format deep mode for display ─────────────
    function formatMode(mode) {
        if (!mode) return 'N/A';
        return mode.replace(/_/g, ' ');
    }

    // ── Helper: format today's date ──────────────────────
    function todayDate() {
        var d = new Date();
        var months = ['Jan','Feb','Mar','Apr','May','Jun',
                      'Jul','Aug','Sep','Oct','Nov','Dec'];
        return months[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
    }

    // ── Helper: detect result color class ────────────────
    function resultColor(result) {
        if (!result) return '';
        var lower = result.toLowerCase();
        if (lower.indexOf('victory') !== -1 || lower.indexOf('win') !== -1) return 'ed-green';
        if (lower.indexOf('defeat') !== -1 || lower.indexOf('loss') !== -1 || lower.indexOf('lose') !== -1) return 'ed-red';
        return 'ed-amber';
    }

    // ── Build HTML ───────────────────────────────────────

    var html = '';

    // Page wrapper
    html += '<div class="ed-page">';

    // ── MASTHEAD ─────────────────────────────────────────
    html += '<div class="ed-masthead">';
    html += '  <div class="ed-kicker">Match Coach</div>';
    html += '  <h1>Post-Match Analysis</h1>';
    html += '  <div class="ed-subtitle">A comprehensive breakdown of your '
          + esc(report.game_name || 'game')
          + ' performance, powered by AI analysis of every moment.</div>';
    html += '  <div class="ed-meta-row">';
    html += '    <span>Session ' + esc(report.session_id || ctx.sessionId || '') + '</span>';
    html += '    <span class="ed-meta-sep">|</span>';
    html += '    <span>' + todayDate() + '</span>';
    html += '    <span class="ed-meta-sep">|</span>';
    html += '    <span>' + ctx.formatDuration(report.duration_seconds || 0) + '</span>';
    html += '  </div>';
    html += '</div>';

    // ── GRADE CALLOUT ────────────────────────────────────
    html += '<div class="ed-grade-callout">';
    html += '  <div class="ed-gc-letter">' + esc(fa.grade || '?') + '</div>';
    html += '  <div class="ed-gc-body">';
    if (fa.match_result) {
        html += '    <div class="ed-gc-result ' + resultColor(fa.match_result) + '">'
              + esc(fa.match_result) + '</div>';
    }
    html += '    <h2>' + esc(fa.grade_reason || 'Analysis pending') + '</h2>';
    if (fa.primary_focus) {
        html += '    <p>' + esc(fa.primary_focus) + '</p>';
    }
    html += '  </div>';
    html += '</div>';

    // ── STATS ROW ────────────────────────────────────────
    html += '<div class="ed-stats">';
    html += '  <div class="ed-stat"><div class="ed-stat-num">'
          + ctx.formatTime(report.duration_seconds || 0)
          + '</div><div class="ed-stat-lbl">Duration</div></div>';
    html += '  <div class="ed-stat"><div class="ed-stat-num">'
          + (report.total_frames || 0)
          + '</div><div class="ed-stat-lbl">Frames</div></div>';
    html += '  <div class="ed-stat"><div class="ed-stat-num">'
          + (report.clips_analyzed || clips.length || 0)
          + '</div><div class="ed-stat-lbl">Clips</div></div>';
    html += '  <div class="ed-stat"><div class="ed-stat-num">'
          + esc(formatMode(config.deep_mode) || 'N/A')
          + '</div><div class="ed-stat-lbl">Mode</div></div>';
    html += '</div>';

    // ── TABS ─────────────────────────────────────────────
    html += '<div class="ed-tabs">';
    html += '  <button class="ed-tab-btn active" data-tab="ed-tab-summary">Summary</button>';
    html += '  <button class="ed-tab-btn" data-tab="ed-tab-deep">Deep Analysis</button>';
    html += '  <button class="ed-tab-btn" data-tab="ed-tab-video">Match Video</button>';
    html += '</div>';

    // ══════════════════════════════════════════════════════
    // TAB 1: SUMMARY
    // ══════════════════════════════════════════════════════
    html += '<div id="ed-tab-summary" class="ed-tab-content active">';

    // Pull quote (primary focus)
    if (fa.primary_focus) {
        html += '<div class="ed-pullquote">';
        html += '  <div class="ed-pq-label">Your Focus</div>';
        html += '  <div class="ed-pq-text">' + esc(fa.primary_focus) + '</div>';
        html += '</div>';
    }

    // Narrative timeline
    if (timeline.early || timeline.mid || timeline.late) {
        html += '<div class="ed-narrative">';
        html += '  <h3>Match Timeline</h3>';
        html += '  <div class="ed-timeline">';
        if (timeline.early) {
            html += '    <div class="ed-tl-item ed-early">';
            html += '      <div class="ed-tl-label">Early Game</div>';
            html += '      <div class="ed-tl-text">' + esc(timeline.early) + '</div>';
            html += '    </div>';
        }
        if (timeline.mid) {
            html += '    <div class="ed-tl-item ed-mid">';
            html += '      <div class="ed-tl-label">Mid Game</div>';
            html += '      <div class="ed-tl-text">' + esc(timeline.mid) + '</div>';
            html += '    </div>';
        }
        if (timeline.late) {
            html += '    <div class="ed-tl-item ed-late">';
            html += '      <div class="ed-tl-label">Late Game</div>';
            html += '      <div class="ed-tl-text">' + esc(timeline.late) + '</div>';
            html += '    </div>';
        }
        html += '  </div>';
        html += '</div>';
    }

    // Good plays + mistakes (two-col)
    if (goodPlays.length || mistakes.length) {
        html += '<div class="ed-two-col">';

        html += '<div class="ed-col">';
        html += '  <h3>Best Plays</h3>';
        if (goodPlays.length) {
            goodPlays.forEach(function (play, i) {
                html += '<div class="ed-col-item">'
                      + '<span class="ed-marker ed-green">+</span> '
                      + window.makeTimestampsClickable(play, 10, 'goodplay', i)
                      + '</div>';
            });
        } else {
            html += '<div class="ed-col-item" style="color:var(--ed-text3)">No notable plays recorded</div>';
        }
        html += '</div>';

        html += '<div class="ed-col">';
        html += '  <h3>Critical Mistakes</h3>';
        if (mistakes.length) {
            mistakes.forEach(function (m, i) {
                html += '<div class="ed-col-item">'
                      + '<span class="ed-marker ed-red">&minus;</span> '
                      + window.makeTimestampsClickable(m, 10, 'mistake', i)
                      + '</div>';
            });
        } else {
            html += '<div class="ed-col-item" style="color:var(--ed-text3)">No critical mistakes detected</div>';
        }
        html += '</div>';

        html += '</div>';
    }

    // Missed opportunities + tips (two-col)
    if (missed.length || tips.length) {
        html += '<div class="ed-two-col">';

        html += '<div class="ed-col">';
        html += '  <h3>Missed Opportunities</h3>';
        if (missed.length) {
            missed.forEach(function (item) {
                html += '<div class="ed-col-item">'
                      + '<span class="ed-marker ed-amber">!</span> '
                      + window.makeTimestampsClickable(item, 10, 'full')
                      + '</div>';
            });
        } else {
            html += '<div class="ed-col-item" style="color:var(--ed-text3)">None identified</div>';
        }
        html += '</div>';

        html += '<div class="ed-col">';
        html += '  <h3>Tips for Next Match</h3>';
        if (tips.length) {
            tips.forEach(function (tip) {
                html += '<div class="ed-col-item">'
                      + '<span class="ed-marker ed-blue">&rarr;</span> '
                      + window.makeTimestampsClickable(tip, 10, 'full')
                      + '</div>';
            });
        } else {
            html += '<div class="ed-col-item" style="color:var(--ed-text3)">Keep up the great work!</div>';
        }
        html += '</div>';

        html += '</div>';
    }

    html += '</div>'; // end #ed-tab-summary

    // ══════════════════════════════════════════════════════
    // TAB 2: DEEP ANALYSIS
    // ══════════════════════════════════════════════════════
    html += '<div id="ed-tab-deep" class="ed-tab-content">';
    html += '<div class="ed-section">';
    html += '  <h3>Clip-by-Clip Analysis</h3>';

    // Config meta
    html += '  <div class="ed-config-meta">';
    html += '    <span>Model: <strong>' + esc(config.deep_model || 'N/A') + '</strong></span>';
    html += '    <span>Mode: <strong>' + esc(formatMode(config.deep_mode)) + '</strong></span>';
    if (config.deep_interval) {
        html += '    <span>Interval: <strong>' + config.deep_interval + ' seconds</strong></span>';
    }
    html += '  </div>';

    // Clips
    if (clips.length === 0) {
        html += '<p style="color:var(--ed-text3);font-size:14px;">No clips available for analysis.</p>';
    } else {
        clips.forEach(function (clip) {
            var typeClass = '';
            var typeLower = (clip.type || '').toLowerCase();
            if (typeLower === 'combat')   typeClass = 'ed-combat';
            if (typeLower === 'tactical') typeClass = 'ed-tactical';
            if (typeLower === 'mistake')  typeClass = 'ed-mistake';

            html += '<div class="ed-clip">';

            // Header: number, time, tag
            html += '  <div class="ed-clip-head">';
            html += '    <span class="ed-clip-num">' + (clip.clip_number || '') + '</span>';
            html += '    <span class="ed-clip-time">'
                  + ctx.formatTime(clip.start_time || 0) + ' &ndash; '
                  + ctx.formatTime(clip.end_time || 0) + '</span>';
            if (clip.type) {
                html += '    <span class="ed-clip-tag ' + typeClass + '">'
                      + esc(clip.type) + '</span>';
            }
            html += '  </div>';

            // Body: video left, analysis right
            html += '  <div class="ed-clip-body">';

            // Video
            html += '    <div class="ed-clip-video">';
            html += '      <div class="video-player" data-src="' + ctx.clipUrl(clip.clip_number) + '"></div>';
            html += '    </div>';

            // Analysis text
            html += '    <div class="ed-clip-analysis">';
            if (clip.situation) {
                html += '      <div class="ed-clip-situation">' + esc(clip.situation) + '</div>';
            }
            if (clip.good_play) {
                html += '      <div class="ed-clip-good">+ ' + esc(clip.good_play) + '</div>';
            }
            if (clip.mistake) {
                html += '      <div class="ed-clip-mistake">&minus; ' + esc(clip.mistake) + '</div>';
            }
            if (clip.tip) {
                html += '      <div class="ed-clip-tip">&ldquo;' + esc(clip.tip) + '&rdquo;</div>';
            }
            html += '    </div>';

            html += '  </div>'; // end .ed-clip-body
            html += '</div>'; // end .ed-clip
        });
    }

    html += '</div>'; // end .ed-section
    html += '</div>'; // end #ed-tab-deep

    // ══════════════════════════════════════════════════════
    // TAB 3: MATCH VIDEO
    // ══════════════════════════════════════════════════════
    html += '<div id="ed-tab-video" class="ed-tab-content">';
    html += '  <div class="ed-video-section">';
    html += '    <h3>Full Match Recording</h3>';
    html += '    <div class="ed-video-wrapper">';
    html += '      <div class="video-player" data-src="' + ctx.fullVideoUrl() + '"></div>';
    html += '    </div>';
    html += '    <div class="ed-video-note">1 frame per second capture &mdash; real-time playback</div>';
    html += '  </div>';
    html += '</div>'; // end #ed-tab-video

    // ── FOOTER ───────────────────────────────────────────
    html += '<div class="ed-footer">Match Coach Report &middot; Powered by Gemini AI</div>';

    html += '</div>'; // end .ed-page

    return html;
};


window.initEditorial = function (report, ctx) {
    'use strict';

    // ── Tab switching ────────────────────────────────────
    document.querySelectorAll('.ed-tab-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            // Deactivate all tabs and content
            document.querySelectorAll('.ed-tab-btn').forEach(function (b) {
                b.classList.remove('active');
            });
            document.querySelectorAll('.ed-tab-content').forEach(function (t) {
                t.classList.remove('active');
            });

            // Activate clicked tab and its content
            btn.classList.add('active');
            var targetId = btn.dataset.tab;
            var target = document.getElementById(targetId);
            if (target) {
                target.classList.add('active');
            }
        });
    });
};
