/**
 * Main Landing Page Interactions & Dynamic Rendering for LEC 2027
 */
(function () {
    "use strict";

    const cfg = window.LEC_CONFIG;
    const { qs, qsa, escapeHtml, padZero, prefersReducedMotion } = window.LECUtils;

    let selectedClass = cfg.eligibleClasses[0] || 8;
    let selectedLeaderboardClass = cfg.eligibleClasses[0] || 8;
    let showDemoLeaderboard = false;
    let countdownTimerId = null;

    /* ----------------------------------------------------------------------
       1. Navbar & Mobile Menu
       ---------------------------------------------------------------------- */
    function initNavigation() {
        const navbar = qs("#navbar");
        const toggleBtn = qs("#mobile-menu-toggle");
        const mobileMenu = qs("#mobile-menu");
        const stickyCta = qs("#mobile-sticky-cta");
        const hero = qs("#hero");

        function onScroll() {
            const y = window.scrollY || window.pageYOffset;
            if (navbar) {
                navbar.classList.toggle("is-scrolled", y > 28);
            }
            if (stickyCta && hero) {
                const heroBottom = hero.offsetTop + hero.offsetHeight * 0.7;
                stickyCta.classList.toggle("is-visible", y > heroBottom);
            }
        }

        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();

        if (toggleBtn && mobileMenu) {
            const setMenuState = (open) => {
                toggleBtn.setAttribute("aria-expanded", String(open));
                mobileMenu.classList.toggle("is-open", open);
                mobileMenu.setAttribute("aria-hidden", String(!open));
                document.body.style.overflow = open ? "hidden" : "";
            };

            toggleBtn.addEventListener("click", () => {
                const isOpen = toggleBtn.getAttribute("aria-expanded") === "true";
                setMenuState(!isOpen);
            });

            qsa(".mobile-menu__link, .mobile-menu .btn", mobileMenu).forEach((el) => {
                el.addEventListener("click", () => setMenuState(false));
            });

            document.addEventListener("keydown", (e) => {
                if (e.key === "Escape" && mobileMenu.classList.contains("is-open")) {
                    setMenuState(false);
                    toggleBtn.focus();
                }
            });
        }
    }

    /* ----------------------------------------------------------------------
       2. Config-Driven Status & CTAs
       ---------------------------------------------------------------------- */
    function initConfigState() {
        const statusText = qs("#hero-status-text");
        const stickySub = qs("#sticky-cta-sub");
        const ctas = qsa("[data-register-cta]");

        if (cfg.registrationOpen) {
            if (statusText) statusText.textContent = "Registrations Open";
            if (stickySub) stickySub.textContent = "Registrations Open · Classes 08–12";
        } else {
            if (statusText) statusText.textContent = "Registrations Opening Soon";
            if (stickySub) stickySub.textContent = "Preview Prototype · Classes 08–12";
            ctas.forEach((btn) => {
                if (btn.textContent.trim().toLowerCase() === "register now") {
                    btn.textContent = "Preview Registration";
                }
            });
        }
    }

    /* ----------------------------------------------------------------------
       3. Announcement Ticker
       ---------------------------------------------------------------------- */
    function initTicker() {
        const track = qs("#ticker-track");
        if (!track || !Array.isArray(cfg.tickerItems)) return;

        const itemsHtml = cfg.tickerItems
            .map(
                (item) =>
                    `<span class="ticker-item">${escapeHtml(item)}<span class="ticker-sep" aria-hidden="true"></span></span>`
            )
            .join("");

        // Duplicate items for seamless infinite marquee
        track.innerHTML = itemsHtml + itemsHtml;
    }

    /* ----------------------------------------------------------------------
       4. Countdown Timer (Handles Null / TBA Gracefully)
       ---------------------------------------------------------------------- */
    function initCountdown() {
        const container = qs("#countdown-container");
        if (!container) return;

        const targetTime = cfg.examDate ? Date.parse(cfg.examDate) : NaN;

        if (!cfg.examDate || Number.isNaN(targetTime)) {
            container.innerHTML = `
                <div>
                    <span class="badge badge--blue" style="margin-bottom: 0.6rem;">Schedule Status</span>
                    <h2 class="display-md">COMPETITION DATE TO BE ANNOUNCED</h2>
                    <p class="text-muted" style="margin-top: 0.35rem; font-size: 0.92rem;">
                        The live countdown will activate automatically once the official LEC ${escapeHtml(cfg.edition)} examination date is confirmed.
                    </p>
                </div>
                <div class="countdown-tba">
                    <span class="countdown-tba__pulse" aria-hidden="true"></span>
                    <div>
                        <div style="font-family: var(--font-display); font-weight: 700; font-size: 0.95rem;">EDITION ${escapeHtml(cfg.edition)} · TBA</div>
                        <div class="text-muted" style="font-size: 0.78rem;">Centralized schedule pending</div>
                    </div>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div>
                <span class="badge badge--gold" style="margin-bottom: 0.6rem;">Countdown to Challenge</span>
                <h2 class="display-md">LEC ${escapeHtml(cfg.edition)} EXAMINATION</h2>
                <p class="text-muted" style="margin-top: 0.35rem; font-size: 0.92rem;">
                    Time remaining until the scheduled examination window opens.
                </p>
            </div>
            <div class="countdown-grid" role="timer" aria-live="off">
                <div class="countdown-cell">
                    <div class="countdown-cell__value" id="cd-days">00</div>
                    <div class="countdown-cell__label">Days</div>
                </div>
                <div class="countdown-cell">
                    <div class="countdown-cell__value" id="cd-hours">00</div>
                    <div class="countdown-cell__label">Hours</div>
                </div>
                <div class="countdown-cell">
                    <div class="countdown-cell__value" id="cd-mins">00</div>
                    <div class="countdown-cell__label">Minutes</div>
                </div>
                <div class="countdown-cell">
                    <div class="countdown-cell__value" id="cd-secs">00</div>
                    <div class="countdown-cell__label">Seconds</div>
                </div>
            </div>
        `;

        const updateClock = () => {
            const diff = Math.max(0, targetTime - Date.now());
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
            const mins = Math.floor((diff / (1000 * 60)) % 60);
            const secs = Math.floor((diff / 1000) % 60);

            const dEl = qs("#cd-days");
            const hEl = qs("#cd-hours");
            const mEl = qs("#cd-mins");
            const sEl = qs("#cd-secs");
            if (dEl) dEl.textContent = padZero(days);
            if (hEl) hEl.textContent = padZero(hours);
            if (mEl) mEl.textContent = padZero(mins);
            if (sEl) sEl.textContent = padZero(secs);

            if (diff === 0 && countdownTimerId) {
                clearInterval(countdownTimerId);
            }
        };

        updateClock();
        countdownTimerId = setInterval(updateClock, 1000);
    }

    /* ----------------------------------------------------------------------
       5. Class Categories Interactive Explorer
       ---------------------------------------------------------------------- */
    function renderClassDossier(clsNum) {
        const dossier = qs("#class-dossier");
        const data = cfg.classDetails[clsNum];
        if (!dossier || !data) return;

        dossier.setAttribute("data-watermark", padZero(clsNum));
        dossier.innerHTML = `
            <div>
                <div class="class-dossier__top">
                    <span class="badge badge--blue">${escapeHtml(data.label)}</span>
                    <span class="badge">${escapeHtml(data.code)}</span>
                </div>
                <h3 class="display-md" style="margin-top: 1.25rem;">${escapeHtml(data.headline)}</h3>
                <p class="text-muted" style="margin-top: 0.75rem; max-width: 58ch;">
                    ${escapeHtml(data.description)}
                </p>
            </div>

            <div>
                <div style="font-family: var(--font-display); font-size: 0.74rem; letter-spacing: 0.14em; text-transform: uppercase; color: var(--text-subtle); margin-bottom: 0.85rem;">
                    Assessment Focus
                </div>
                <div class="class-dossier__list">
                    ${data.focusAreas
                        .map((item) => `<div class="class-dossier__item">${escapeHtml(item)}</div>`)
                        .join("")}
                </div>
            </div>

            <div class="class-dossier__notice">
                <span class="text-muted" style="font-size: 0.86rem;">
                    <strong style="color: var(--gold);">Status:</strong> ${escapeHtml(data.statusNote)}
                </span>
                <a href="registration.html?class=${encodeURIComponent(clsNum)}" class="btn btn--secondary btn--sm">
                    Select Class ${escapeHtml(clsNum)}
                </a>
            </div>
        `;
    }

    function initClassCategories() {
        const tablist = qs("#class-tablist");
        if (!tablist) return;

        tablist.innerHTML = cfg.eligibleClasses
            .map((cls) => {
                const info = cfg.classDetails[cls];
                const active = cls === selectedClass;
                return `
                    <button type="button"
                        class="class-tab ${active ? "is-active" : ""}"
                        role="tab"
                        aria-selected="${active}"
                        data-class-select="${cls}">
                        <span>
                            <span class="class-tab__code">${escapeHtml(info.code)}</span>
                            <span class="class-tab__tier">${escapeHtml(info.label)}</span>
                        </span>
                        <span class="class-tab__arrow" aria-hidden="true">→</span>
                    </button>
                `;
            })
            .join("");

        renderClassDossier(selectedClass);

        tablist.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-class-select]");
            if (!btn) return;
            selectedClass = Number(btn.getAttribute("data-class-select"));
            qsa(".class-tab", tablist).forEach((tab) => {
                const isSelected = Number(tab.getAttribute("data-class-select")) === selectedClass;
                tab.classList.toggle("is-active", isSelected);
                tab.setAttribute("aria-selected", String(isSelected));
            });
            renderClassDossier(selectedClass);
        });
    }

    /* ----------------------------------------------------------------------
       6. Competition Format Briefing Grid
       ---------------------------------------------------------------------- */
    function initCompetitionFormat() {
        const grid = qs("#format-grid");
        if (!grid || !Array.isArray(cfg.competitionFormat)) return;

        grid.innerHTML = cfg.competitionFormat
            .map(
                (item) => `
                <article class="format-cell">
                    <span class="format-cell__label">${escapeHtml(item.label)}</span>
                    <div class="format-cell__value">${escapeHtml(item.value)}</div>
                    <p class="format-cell__detail">${escapeHtml(item.detail)}</p>
                </article>
            `
            )
            .join("");
    }

    /* ----------------------------------------------------------------------
       7. Scholarships & Awards
       ---------------------------------------------------------------------- */
    function initScholarships() {
        const podium = qs("#awards-podium");
        const honour = qs("#awards-honour");
        if (!podium || !honour || !Array.isArray(cfg.scholarshipTiers)) return;

        const featured = cfg.scholarshipTiers.filter((t) => t.featured);
        const secondary = cfg.scholarshipTiers.filter((t) => !t.featured);

        podium.innerHTML = featured
            .map((tier, idx) => {
                const isFirst = idx === 0;
                return `
                    <article class="award-card ${isFirst ? "award-card--rank1" : ""}">
                        <div>
                            <div class="award-card__header">
                                <span class="badge ${isFirst ? "badge--gold" : "badge--blue"}">${escapeHtml(tier.badge)}</span>
                                <span class="award-card__rank tabular">${escapeHtml(tier.rank)}</span>
                            </div>
                            <h3 class="award-card__title" style="margin-top: 1.25rem;">${escapeHtml(tier.title)}</h3>
                            <p class="award-card__subtitle">${escapeHtml(tier.subtitle)}</p>
                            <p class="text-muted" style="margin-top: 0.85rem; font-size: 0.9rem;">${escapeHtml(tier.detail)}</p>
                        </div>
                        <div class="award-card__placeholder">${escapeHtml(tier.awardPlaceholder)}</div>
                    </article>
                `;
            })
            .join("");

        honour.innerHTML = secondary
            .map(
                (tier) => `
                <article class="honour-item">
                    <span class="badge" style="align-self: flex-start;">${escapeHtml(tier.badge)}</span>
                    <h3 class="honour-item__title">${escapeHtml(tier.title)}</h3>
                    <p class="text-muted" style="font-size: 0.86rem;">${escapeHtml(tier.detail)}</p>
                    <div style="font-family: var(--font-display); font-size: 0.82rem; font-weight: 600; color: var(--gold); margin-top: auto; padding-top: 0.5rem;">
                        ${escapeHtml(tier.awardPlaceholder)}
                    </div>
                </article>
            `
            )
            .join("");
    }

    /* ----------------------------------------------------------------------
       8. Leaderboard Preview
       ---------------------------------------------------------------------- */
    function renderLeaderboardPanel() {
        const panel = qs("#leaderboard-panel");
        if (!panel) return;

        if (!cfg.rankingsAvailable && !showDemoLeaderboard) {
            panel.innerHTML = `
                <div class="leaderboard-empty">
                    <span class="badge badge--blue">Class ${escapeHtml(selectedLeaderboardClass)} · Edition ${escapeHtml(cfg.edition)}</span>
                    <h3 class="display-md">Rankings will be revealed after the challenge.</h3>
                    <p class="text-muted" style="max-width: 52ch; font-size: 0.94rem;">
                        Official standard-wise scores and rank lists will be published here after the LEC ${escapeHtml(cfg.edition)} evaluation is complete.
                    </p>
                </div>
            `;
            return;
        }

        const rows = cfg.sampleLeaderboard[selectedLeaderboardClass] || [];
        const top3 = rows.slice(0, 3);

        panel.innerHTML = `
            <div class="leaderboard-banner">
                <span>Sample Demo Format — Illustrative Placeholder Data Only (Not Real Participants)</span>
                <span>Class ${escapeHtml(selectedLeaderboardClass)}</span>
            </div>
            <div class="leaderboard-podium">
                ${top3
                    .map(
                        (entry) => `
                    <div class="podium-spot ${entry.rank === 1 ? "podium-spot--first" : ""}">
                        <span class="podium-spot__rank">RANK 0${escapeHtml(entry.rank)}</span>
                        <span class="podium-spot__name">${escapeHtml(entry.name)}</span>
                        <span class="text-muted" style="font-size: 0.8rem;">${escapeHtml(entry.school)}</span>
                        <span class="podium-spot__score tabular">${escapeHtml(entry.score)}</span>
                    </div>
                `
                    )
                    .join("")}
            </div>
            <div class="leaderboard-table-wrap">
                <table class="leaderboard-table">
                    <thead>
                        <tr>
                            <th>Rank</th>
                            <th>Student (Demo)</th>
                            <th>Class</th>
                            <th>Score (Sample)</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rows
                            .map(
                                (entry) => `
                            <tr>
                                <td class="tabular"><strong>#${padZero(entry.rank)}</strong></td>
                                <td>${escapeHtml(entry.name)}</td>
                                <td>Class ${escapeHtml(selectedLeaderboardClass)}</td>
                                <td class="tabular" style="color: var(--blue-bright); font-weight: 600;">${escapeHtml(entry.score)}</td>
                            </tr>
                        `
                            )
                            .join("")}
                    </tbody>
                </table>
            </div>
        `;
    }

    function initLeaderboard() {
        const tabs = qs("#leaderboard-tabs");
        const demoBtn = qs("#toggle-demo-leaderboard");
        if (!tabs) return;

        tabs.innerHTML = cfg.eligibleClasses
            .map((cls) => {
                const active = cls === selectedLeaderboardClass;
                return `
                    <button type="button"
                        class="pill-tab ${active ? "is-active" : ""}"
                        role="tab"
                        aria-selected="${active}"
                        data-lb-class="${cls}">
                        CLASS ${cls}
                    </button>
                `;
            })
            .join("");

        renderLeaderboardPanel();

        tabs.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-lb-class]");
            if (!btn) return;
            selectedLeaderboardClass = Number(btn.getAttribute("data-lb-class"));
            qsa(".pill-tab", tabs).forEach((t) => {
                const isSel = Number(t.getAttribute("data-lb-class")) === selectedLeaderboardClass;
                t.classList.toggle("is-active", isSel);
                t.setAttribute("aria-selected", String(isSel));
            });
            renderLeaderboardPanel();
        });

        if (demoBtn) {
            demoBtn.addEventListener("click", () => {
                showDemoLeaderboard = !showDemoLeaderboard;
                demoBtn.setAttribute("aria-pressed", String(showDemoLeaderboard));
                demoBtn.textContent = showDemoLeaderboard ? "Hide Sample Format" : "Preview Sample Format";
                renderLeaderboardPanel();
            });
        }
    }

    /* ----------------------------------------------------------------------
       9. FAQ Accordion
       ---------------------------------------------------------------------- */
    function initFaq() {
        const list = qs("#faq-list");
        if (!list || !Array.isArray(cfg.faqs)) return;

        list.innerHTML = cfg.faqs
            .map(
                (item, idx) => `
                <div class="faq-item">
                    <button type="button"
                        class="faq-trigger"
                        aria-expanded="false"
                        aria-controls="faq-panel-${idx}"
                        id="faq-trigger-${idx}">
                        <span>${escapeHtml(item.q)}</span>
                        <span class="faq-icon" aria-hidden="true">+</span>
                    </button>
                    <div class="faq-panel" id="faq-panel-${idx}" role="region" aria-labelledby="faq-trigger-${idx}">
                        <div class="faq-panel__inner">
                            <p class="faq-panel__content">${escapeHtml(item.a)}</p>
                        </div>
                    </div>
                </div>
            `
            )
            .join("");

        list.addEventListener("click", (e) => {
            const trigger = e.target.closest(".faq-trigger");
            if (!trigger) return;

            const isExpanded = trigger.getAttribute("aria-expanded") === "true";
            const panelId = trigger.getAttribute("aria-controls");
            const panel = qs(`#${panelId}`);

            // Close others for clean editorial focus
            qsa(".faq-trigger", list).forEach((btn) => {
                btn.setAttribute("aria-expanded", "false");
            });
            qsa(".faq-panel", list).forEach((p) => {
                p.classList.remove("is-open");
            });

            if (!isExpanded && panel) {
                trigger.setAttribute("aria-expanded", "true");
                panel.classList.add("is-open");
            }
        });
    }

    /* ----------------------------------------------------------------------
       10. Footer Contact & Legal Modal
       ---------------------------------------------------------------------- */
    function initFooterAndModal() {
        const contactList = qs("#footer-contact-list");
        if (contactList) {
            const igHtml = cfg.socialLinks && cfg.socialLinks.instagram
                ? `<a href="${escapeHtml(cfg.socialLinks.instagram)}" target="_blank" rel="noopener noreferrer" class="footer__link">Instagram</a>`
                : `<span>Instagram · Official handle TBA</span>`;

            contactList.innerHTML = `
                <li><span>${escapeHtml(cfg.contactEmail || "Email TBA")}</span></li>
                <li><span>${escapeHtml(cfg.contactPhone || "Phone TBA")}</span></li>
                <li><span>${escapeHtml(cfg.contactAddress || "Address TBA")}</span></li>
                <li>${igHtml}</li>
            `;
        }

        const modal = qs("#info-modal");
        const modalTitle = qs("#modal-title");
        const modalBody = qs("#modal-body");
        const closeBtn = qs("#modal-close");

        const modalCopy = {
            terms: {
                title: "Terms & Conditions (Placeholder)",
                body: "Official Terms & Conditions for Lakshya Excellence Challenge (LEC) 2027 will be published prior to the opening of live registrations. Participation, scholarship awards, and examination rules will be governed by the final guidelines issued by Lakshya Private Tuitions."
            },
            privacy: {
                title: "Privacy Policy (Placeholder)",
                body: "This prototype website does not transmit or store candidate data on any external server. Any sample registration details entered in the prototype flow remain strictly in your local browser storage for demonstration purposes."
            }
        };

        const closeModal = () => {
            if (!modal) return;
            modal.classList.remove("is-open");
            modal.setAttribute("aria-hidden", "true");
        };

        qsa("[data-modal-open]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const key = btn.getAttribute("data-modal-open");
                const content = modalCopy[key];
                if (!modal || !content) return;
                modalTitle.textContent = content.title;
                modalBody.textContent = content.body;
                modal.classList.add("is-open");
                modal.setAttribute("aria-hidden", "false");
                if (closeBtn) closeBtn.focus();
            });
        });

        if (closeBtn) closeBtn.addEventListener("click", closeModal);
        if (modal) {
            modal.addEventListener("click", (e) => {
                if (e.target === modal) closeModal();
            });
            document.addEventListener("keydown", (e) => {
                if (e.key === "Escape" && modal.classList.contains("is-open")) {
                    closeModal();
                }
            });
        }
    }

    /* ----------------------------------------------------------------------
       11. Scroll Reveals
       ---------------------------------------------------------------------- */
    function initScrollReveals() {
        const elements = qsa(".reveal");
        if (!elements.length) return;

        if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
            elements.forEach((el) => el.classList.add("is-visible"));
            return;
        }

        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
        );

        elements.forEach((el) => observer.observe(el));
    }

    /* ----------------------------------------------------------------------
       12. Remote Competition Settings Sync (Optional Supabase Integration)
       ---------------------------------------------------------------------- */
    async function syncRemoteSettings() {
        if (!window.LECSupabase || !window.LECSupabase.isConfigured() || !window.LECDataService) {
            return;
        }
        try {
            const remote = await window.LECDataService.fetchPublicSettings();
            if (!remote) return;

            if (remote.edition) cfg.edition = remote.edition;
            if (typeof remote.registration_open === "boolean") cfg.registrationOpen = remote.registration_open;
            if (remote.exam_date) cfg.examDate = remote.exam_date;
            if (remote.registration_deadline) cfg.registrationDeadline = remote.registration_deadline;
            if (remote.exam_mode) cfg.examMode = remote.exam_mode;

            if (Array.isArray(cfg.competitionFormat)) {
                cfg.competitionFormat.forEach((item) => {
                    if (item.key === "mode" && remote.exam_mode) item.value = remote.exam_mode;
                    if (item.key === "duration" && remote.exam_duration) item.value = remote.exam_duration;
                    if (item.key === "date" && remote.exam_date) {
                        item.value = new Date(remote.exam_date).toLocaleDateString(undefined, {
                            year: "numeric",
                            month: "short",
                            day: "numeric"
                        });
                    }
                });
            }

            if (countdownTimerId) {
                clearInterval(countdownTimerId);
                countdownTimerId = null;
            }
            initConfigState();
            initCountdown();
            initCompetitionFormat();
        } catch (err) {
            console.warn("Using local LEC_CONFIG fallback:", err.message);
        }
    }

    /* ----------------------------------------------------------------------
       Initialize Application
       ---------------------------------------------------------------------- */
    document.addEventListener("DOMContentLoaded", () => {
        initNavigation();
        initConfigState();
        initTicker();
        initCountdown();
        initClassCategories();
        initCompetitionFormat();
        initScholarships();
        initLeaderboard();
        initFaq();
        initFooterAndModal();
        initScrollReveals();
        syncRemoteSettings();
    });
})();
