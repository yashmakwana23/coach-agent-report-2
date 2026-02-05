/**
 * Infographic Theme - Match Coach Report
 *
 * Light theme, single scrolling page with data-visualization aesthetic.
 * SVG ring chart for grade, horizontal progress bars, clip grid with video players.
 *
 * Globals:
 *   window.renderInfographic(report, ctx) -> HTML string
 *   window.initInfographic(report, ctx)   -> post-render animations
 */

(function () {
    'use strict';

    // ── Grade mapping ──────────────────────────────────────────
    var GRADE_MAP = {
        'A+': 100, 'A': 95, 'A-': 90,
        'B+': 85,  'B': 80, 'B-': 75,
        'C+': 70,  'C': 65, 'C-': 60,
        'D+': 55,  'D': 50, 'D-': 45,
        'F': 30
    };

    function gradeToPercent(grade) {
        if (!grade) return 50;
        var key = grade.trim().toUpperCase();
        return GRADE_MAP[key] !== undefined ? GRADE_MAP[key] : 50;
    }

    function gradeColor(grade) {
        if (!grade) return 'var(--ig-text3)';
        var first = grade.trim().toUpperCase().charAt(0);
        if (first === 'A' || first === 'B') return 'var(--ig-ring-green)';
        if (first === 'C') return 'var(--ig-ring-amber)';
        return 'var(--ig-ring-red)';
    }

    // ── Helpers ────────────────────────────────────────────────

    function esc(str) {
        if (!str) return '';
        return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function safe(val, fallback) {
        return (val !== undefined && val !== null && val !== '') ? val : (fallback || '');
    }

    function clipTypeClass(type) {
        if (!type) return 'ig-clip-type-default';
        var t = type.toLowerCase();
        if (t === 'tactical') return 'ig-clip-type-tactical';
        if (t === 'combat') return 'ig-clip-type-combat';
        if (t === 'mistake') return 'ig-clip-type-mistake';
        return 'ig-clip-type-default';
    }

    // ── SVG Ring Builder ───────────────────────────────────────

    function buildGradeRing(grade) {
        var pct = gradeToPercent(grade);
        var color = gradeColor(grade);
        var radius = 86;
        var circumference = 2 * Math.PI * radius;
        // Start fully offset (empty) - animation will fill via JS
        var targetOffset = circumference - (circumference * pct / 100);

        return '' +
            '<div class="ig-ring-wrap">' +
                '<svg viewBox="0 0 200 200">' +
                    '<circle class="ig-ring-bg" cx="100" cy="100" r="' + radius + '"/>' +
                    '<circle class="ig-ring-fg" cx="100" cy="100" r="' + radius + '"' +
                        ' style="stroke:' + color + ';' +
                        'stroke-dasharray:' + circumference + ';' +
                        'stroke-dashoffset:' + circumference + '"' +
                        ' data-target-offset="' + targetOffset + '"' +
                        ' data-circumference="' + circumference + '"/>' +
                '</svg>' +
                '<div class="ig-ring-label">' +
                    '<div class="ig-ring-grade" style="color:' + color + '">' + esc(grade) + '</div>' +
                    '<div class="ig-ring-pct">' + pct + '%</div>' +
                '</div>' +
            '</div>';
    }

    // ── Numbered list builder ──────────────────────────────────

    function buildList(items, accentClass, heading, barColor, audioContext) {
        if (!items || items.length === 0) return '';

        // Default to 'full' context if not specified
        audioContext = audioContext || 'full';

        var html = '<div class="ig-list-section ig-animate-in">' +
            '<div class="ig-list-heading ' + accentClass + '">' +
                '<span class="ig-list-heading-bar"></span>' +
                esc(heading) +
            '</div>' +
            '<ul class="ig-list ' + accentClass + '">';

        for (var i = 0; i < items.length; i++) {
            // Pass finalIndex for Good Plays and Mistakes sections to use final_analysis audio
            var finalIndex = (audioContext === 'goodplay' || audioContext === 'mistake') ? i : null;
            html += '<li class="ig-list-item">' +
                '<div class="ig-list-num">' + (i + 1) + '</div>' +
                '<div class="ig-list-text">' + window.makeTimestampsClickable(items[i], 10, audioContext, finalIndex) + '</div>' +
            '</li>';
        }

        html += '</ul></div>';
        return html;
    }

    // ── Render function ────────────────────────────────────────

    window.renderInfographic = function (report, ctx) {
        if (!report) return '<div class="ig-page"><p>No report data available.</p></div>';

        var fa = report.final_analysis || {};
        var clips = report.clips || [];
        var config = report.config || {};
        var grade = safe(fa.grade, '?');
        var timeline = fa.timeline || {};

        var html = '<div class="ig-page">';

        // ── 1. Header Bar ──────────────────────────────────────
        var durationStr = ctx.formatDuration ? ctx.formatDuration(report.duration_seconds || 0) : (report.duration_seconds || 0) + 's';
        var clipsCount = report.clips_analyzed || clips.length || 0;

        html += '<div class="ig-header ig-animate-in">' +
            '<div class="ig-header-left">' +
                '<div class="ig-header-game">' + esc(safe(report.game_name, 'Match Report')) + '</div>' +
                '<div class="ig-header-meta">Session ' + esc(safe(report.session_id, ctx.sessionId)) + '</div>' +
            '</div>' +
            '<div class="ig-header-right">' +
                '<div class="ig-header-badge">Match Coach</div>' +
                '<div class="ig-header-stats">' + esc(durationStr) + ' &middot; ' + clipsCount + ' clips</div>' +
            '</div>' +
        '</div>';

        // ── 2. Grade Ring + Result + Reason ────────────────────
        html += '<div class="ig-grade-section ig-animate-in">';
        html += buildGradeRing(grade);

        if (fa.match_result) {
            html += '<div class="ig-match-result">' + esc(fa.match_result) + '</div>';
        }

        if (fa.grade_reason) {
            html += '<div class="ig-grade-reason">' + esc(fa.grade_reason) + '</div>';
        }

        html += '</div>';

        html += '<div class="ig-divider"></div>';

        // ── 4. Primary Focus Callout ───────────────────────────
        if (fa.primary_focus) {
            html += '<div class="ig-focus ig-animate-in">' +
                '<div class="ig-focus-label">Your #1 Priority</div>' +
                '<div class="ig-focus-text">' + esc(fa.primary_focus) + '</div>' +
            '</div>';
        }

        // ── 5. Timeline ────────────────────────────────────────
        if (timeline.early || timeline.mid || timeline.late) {
            html += '<div class="ig-section-title ig-animate-in">Match Timeline</div>';
            html += '<div class="ig-timeline ig-animate-in">';

            html += buildTimelinePhase('ig-tl-early', 'Early', timeline.early);
            html += buildTimelinePhase('ig-tl-mid', 'Mid', timeline.mid);
            html += buildTimelinePhase('ig-tl-late', 'Late', timeline.late);

            html += '</div>';
        }

        // ── 6. Good Plays ──────────────────────────────────────
        if (fa.good_plays && fa.good_plays.length > 0) {
            html += '<div class="ig-section-title ig-animate-in">Good Plays</div>';
            html += buildList(fa.good_plays, 'ig-list-green', 'Best Plays', null, 'goodplay');
        }

        // ── 7. Mistakes ────────────────────────────────────────
        if (fa.mistakes && fa.mistakes.length > 0) {
            html += '<div class="ig-section-title ig-animate-in">Mistakes</div>';
            html += buildList(fa.mistakes, 'ig-list-red', 'Critical Mistakes', null, 'mistake');
        }

        // ── 8. Missed Opportunities ────────────────────────────
        if (fa.missed_opportunities && fa.missed_opportunities.length > 0) {
            html += '<div class="ig-section-title ig-animate-in">Missed Opportunities</div>';
            html += buildList(fa.missed_opportunities, 'ig-list-amber', 'Missed Opportunities', null, 'full');
        }

        // ── 9. Tips for Next Match ─────────────────────────────
        if (fa.next_match_tips && fa.next_match_tips.length > 0) {
            html += '<div class="ig-section-title ig-animate-in">Improvement Plan</div>';
            html += buildList(fa.next_match_tips, 'ig-list-blue', 'Tips for Next Match', null, 'full');
        }

        html += '<div class="ig-divider"></div>';

        // ── 10 & 11. Clips Section ─────────────────────────────
        if (clips.length > 0) {
            html += '<div class="ig-clips-section">';
            html += '<div class="ig-section-title ig-animate-in">Clip Analysis</div>';
            html += '<div class="ig-clip-grid">';

            for (var i = 0; i < clips.length; i++) {
                html += buildClipCard(clips[i], ctx);
            }

            html += '</div></div>';
        }

        // ── 12. Full Match Video ───────────────────────────────
        html += '<div class="ig-full-video-section ig-animate-in">';
        html += '<div class="ig-section-title">Full Match</div>';
        html += '<div class="ig-full-video">';
        html += '<div class="video-player" data-src="' + esc(ctx.fullVideoUrl()) + '"></div>';
        html += '<div class="ig-full-video-info">' +
            '<span class="ig-full-video-title">Full Match Recording</span>' +
            '<span class="ig-full-video-meta">' +
                esc(durationStr) +
                (config.deep_interval ? ' &middot; ' + config.deep_interval + 's interval' : '') +
            '</span>' +
        '</div>';
        html += '</div></div>';

        // ── 13. Footer ─────────────────────────────────────────
        html += '<div class="ig-footer ig-animate-in">' +
            'Match Coach Report &middot; Powered by 6labs.ai &middot; Session ' +
            esc(safe(report.session_id, ctx.sessionId)) +
        '</div>';

        html += '</div>'; // close .ig-page
        return html;
    };

    // ── Stat card builder ──────────────────────────────────────

    function buildStatCard(value, label, barClass, barPercent) {
        return '<div class="ig-stat-card">' +
            '<div class="ig-stat-value">' + esc(value) + '</div>' +
            '<div class="ig-stat-label">' + esc(label) + '</div>' +
            '<div class="ig-stat-bar">' +
                '<div class="ig-stat-bar-fill ' + barClass + '" data-width="' + barPercent + '"></div>' +
            '</div>' +
        '</div>';
    }

    // ── Timeline phase builder ─────────────────────────────────

    function buildTimelinePhase(phaseClass, label, text) {
        return '<div class="ig-tl-phase ' + phaseClass + '">' +
            '<div class="ig-tl-bar"></div>' +
            '<div class="ig-tl-label">' + esc(label) + '</div>' +
            '<div class="ig-tl-text">' + esc(safe(text, 'No data for this phase.')) + '</div>' +
        '</div>';
    }

    // ── Clip card builder ──────────────────────────────────────

    function buildClipCard(clip, ctx) {
        var clipNum = clip.clip_number || 0;
        var startTime = clip.start_time || 0;
        var endTime = clip.end_time || 0;
        var duration = endTime - startTime;
        var timeLabel = ctx.formatTime ? ctx.formatTime(startTime) + ' - ' + ctx.formatTime(endTime) : startTime + 's';
        var typeClass = clipTypeClass(clip.type);

        var html = '<div class="ig-clip-card ig-animate-in">';

        // Video area with badges
        html += '<div class="ig-clip-video">';
        html += '<span class="ig-clip-badge">#' + clipNum + '</span>';

        if (clip.type) {
            html += '<span class="ig-clip-type ' + typeClass + '">' + esc(clip.type) + '</span>';
        }

        html += '<span class="ig-clip-time">' + esc(timeLabel) + '</span>';
        html += '<div class="video-player" data-src="' + esc(ctx.clipUrl(clipNum)) + '" data-clip="' + clipNum + '"></div>';
        html += '</div>';

        // Body - only show non-empty fields
        html += '<div class="ig-clip-body">';

        if (clip.situation && clip.situation.trim() && clip.situation.toLowerCase() !== 'none') {
            html += '<div class="ig-clip-situation">' + esc(clip.situation) + '</div>';
        }

        if (clip.good_play && clip.good_play.trim() && clip.good_play.toLowerCase() !== 'none') {
            html += '<div class="ig-clip-good">' + esc(clip.good_play) + '</div>';
        }

        if (clip.mistake && clip.mistake.trim() && clip.mistake.toLowerCase() !== 'none') {
            html += '<div class="ig-clip-mistake">' + esc(clip.mistake) + '</div>';
        }

        if (clip.tip && clip.tip.trim() && clip.tip.toLowerCase() !== 'none') {
            html += '<div class="ig-clip-tip">' + esc(clip.tip) + '</div>';
        }

        html += '</div>'; // close ig-clip-body
        html += '</div>'; // close ig-clip-card

        return html;
    }

    // ── Post-render initialization ─────────────────────────────

    window.initInfographic = function (report, ctx) {

        // ── Animate progress bars on scroll ────────────────────
        var bars = document.querySelectorAll('.ig-stat-bar-fill[data-width]');
        var animateElements = document.querySelectorAll('.ig-animate-in');

        // Intersection Observer for scroll-based animations
        if ('IntersectionObserver' in window) {

            // Observer for fade-in animations
            var fadeObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('ig-visible');
                        fadeObserver.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

            animateElements.forEach(function (el) {
                fadeObserver.observe(el);
            });

            // Observer for progress bars
            var barObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        var target = entry.target;
                        var width = target.getAttribute('data-width');
                        requestAnimationFrame(function () {
                            target.style.width = width + '%';
                        });
                        barObserver.unobserve(target);
                    }
                });
            }, { threshold: 0.3 });

            bars.forEach(function (bar) {
                barObserver.observe(bar);
            });

            // Observer for SVG ring animation
            var ringFg = document.querySelector('.ig-ring-fg');
            if (ringFg) {
                var ringObserver = new IntersectionObserver(function (entries) {
                    entries.forEach(function (entry) {
                        if (entry.isIntersecting) {
                            var targetOffset = parseFloat(ringFg.getAttribute('data-target-offset'));
                            requestAnimationFrame(function () {
                                ringFg.style.strokeDashoffset = targetOffset;
                            });
                            ringObserver.unobserve(entry.target);
                        }
                    });
                }, { threshold: 0.3 });

                ringObserver.observe(ringFg);
            }

        } else {
            // Fallback: animate immediately for browsers without IntersectionObserver
            animateElements.forEach(function (el) {
                el.classList.add('ig-visible');
            });

            bars.forEach(function (bar) {
                bar.style.width = bar.getAttribute('data-width') + '%';
            });

            var ringFg = document.querySelector('.ig-ring-fg');
            if (ringFg) {
                ringFg.style.strokeDashoffset = ringFg.getAttribute('data-target-offset');
            }
        }
    };

})();
