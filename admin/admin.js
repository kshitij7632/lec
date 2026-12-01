/**
 * LEC 2027 Demo Admin Dashboard (Local Mock + Session Data)
 */
(function () {
    "use strict";

    const { qs, qsa, escapeHtml, formatDateDisplay, formatDuration, getSavedRegistrations, getDemoAttempts, clearSavedRegistrations } = window.LECUtils;
    const { BASE_QUESTIONS } = window.LEC_EXAM_BANK;

    // Clearly labeled sample mock participants so the presentation dashboard is populated immediately
    const SAMPLE_MOCK_PARTICIPANTS = [
        {
            registrationId: "DEMO-MOCK-C10-101",
            fullName: "Sample Student 01",
            currentClass: "10",
            schoolName: "Demo Public School",
            cityArea: "Pune",
            studentPhone: "9000000001",
            existingLakshya: "No",
            isMockSample: true,
            submittedAt: "2026-11-28T10:15:00.000Z",
            attempt: {
                totalScore: 68,
                maxMarks: 80,
                percentage: 85.0,
                correct: 17,
                incorrect: 2,
                unattempted: 1,
                timeTakenSeconds: 940
            }
        },
        {
            registrationId: "DEMO-MOCK-C09-102",
            fullName: "Sample Student 02",
            currentClass: "9",
            schoolName: "Demo Vidyalaya",
            cityArea: "Thane",
            studentPhone: "9000000002",
            existingLakshya: "Yes",
            isMockSample: true,
            submittedAt: "2026-11-29T11:30:00.000Z",
            attempt: {
                totalScore: 56,
                maxMarks: 80,
                percentage: 70.0,
                correct: 14,
                incorrect: 4,
                unattempted: 2,
                timeTakenSeconds: 1020
            }
        },
        {
            registrationId: "DEMO-MOCK-C12-103",
            fullName: "Sample Student 03",
            currentClass: "12",
            schoolName: "Demo Junior College",
            cityArea: "Mumbai",
            studentPhone: "9000000003",
            existingLakshya: "Yes",
            isMockSample: true,
            submittedAt: "2026-11-30T14:20:00.000Z",
            attempt: {
                totalScore: 72,
                maxMarks: 80,
                percentage: 90.0,
                correct: 18,
                incorrect: 2,
                unattempted: 0,
                timeTakenSeconds: 865
            }
        },
        {
            registrationId: "DEMO-MOCK-C08-104",
            fullName: "Sample Student 04",
            currentClass: "8",
            schoolName: "Demo Academy",
            cityArea: "Nashik",
            studentPhone: "9000000004",
            existingLakshya: "No",
            isMockSample: true,
            submittedAt: "2026-11-30T16:45:00.000Z",
            attempt: null
        },
        {
            registrationId: "DEMO-MOCK-C11-105",
            fullName: "Sample Student 05",
            currentClass: "11",
            schoolName: "Demo High School",
            cityArea: "Pune",
            studentPhone: "9000000005",
            existingLakshya: "No",
            isMockSample: true,
            submittedAt: "2026-12-01T09:10:00.000Z",
            attempt: {
                totalScore: 44,
                maxMarks: 80,
                percentage: 55.0,
                correct: 11,
                incorrect: 6,
                unattempted: 3,
                timeTakenSeconds: 1110
            }
        }
    ];

    let combinedRecords = [];
    let currentQbSubject = "All";

    function buildCombinedDataset() {
        const sessionRegs = getSavedRegistrations();
        const sessionAttempts = getDemoAttempts();

        const attemptByRegId = {};
        sessionAttempts.forEach((att) => {
            if (!attemptByRegId[att.registrationId]) {
                attemptByRegId[att.registrationId] = att;
            }
        });

        const liveRecords = sessionRegs.map((reg) => ({
            ...reg,
            isMockSample: false,
            attempt: attemptByRegId[reg.registrationId] || null
        }));

        // Also include any quick-demo attempts that weren't preceded by a registration form
        sessionAttempts.forEach((att) => {
            const exists = liveRecords.some((r) => r.registrationId === att.registrationId);
            if (!exists) {
                liveRecords.push({
                    registrationId: att.registrationId,
                    fullName: att.fullName,
                    currentClass: att.currentClass,
                    schoolName: att.schoolName || "Demo School",
                    cityArea: att.cityArea || "Presentation Mode",
                    existingLakshya: att.existingLakshya || "No",
                    isMockSample: false,
                    submittedAt: att.submittedAt,
                    attempt: att
                });
            }
        });

        combinedRecords = [...liveRecords, ...SAMPLE_MOCK_PARTICIPANTS];
    }

    function sourceBadgeHtml(record) {
        return record.isMockSample
            ? `<span class="badge">Sample Mock</span>`
            : `<span class="badge badge--blue">Live Session</span>`;
    }

    function renderOverview() {
        const kpisEl = qs("#overview-kpis");
        const chartsEl = qs("#overview-charts");
        const recentBody = qs("#recent-table-body");
        const recentMobile = qs("#recent-mobile-cards");
        const navCount = qs("#nav-reg-count");

        const totalRegs = combinedRecords.length;
        const attemptedList = combinedRecords.filter((r) => Boolean(r.attempt));
        const attemptCount = attemptedList.length;
        const completionRate = totalRegs ? Math.round((attemptCount / totalRegs) * 100) : 0;
        const avgScore = attemptCount
            ? (attemptedList.reduce((acc, r) => acc + r.attempt.percentage, 0) / attemptCount).toFixed(1)
            : "0.0";

        if (navCount) navCount.textContent = String(totalRegs);

        kpisEl.innerHTML = `
            <div class="kpi-card kpi-card--accent">
                <span class="kpi-card__label">Demo Registrations</span>
                <span class="kpi-card__value">${totalRegs}</span>
            </div>
            <div class="kpi-card">
                <span class="kpi-card__label">Test Attempts</span>
                <span class="kpi-card__value">${attemptCount}</span>
            </div>
            <div class="kpi-card">
                <span class="kpi-card__label">Completion Rate</span>
                <span class="kpi-card__value">${completionRate}%</span>
            </div>
            <div class="kpi-card kpi-card--gold">
                <span class="kpi-card__label">Average Score</span>
                <span class="kpi-card__value">${avgScore}%</span>
            </div>
        `;

        // Class-wise breakdown
        const classCounts = [8, 9, 10, 11, 12].map((c) => ({
            label: `Class ${c}`,
            count: combinedRecords.filter((r) => Number(r.currentClass) === c).length
        }));
        const maxClass = Math.max(1, ...classCounts.map((x) => x.count));
        const classBarsHtml = classCounts
            .map(
                (item) => `
            <div class="bar-row">
                <span>${item.label}</span>
                <div class="bar-track"><div class="bar-fill" style="width: ${(item.count / maxClass) * 100}%"></div></div>
                <strong class="tabular" style="text-align: right;">${item.count}</strong>
            </div>
        `
            )
            .join("");

        // Result distribution
        const topBand = attemptedList.filter((r) => r.attempt.percentage >= 85).length;
        const meritBand = attemptedList.filter((r) => r.attempt.percentage >= 65 && r.attempt.percentage < 85).length;
        const baseBand = attemptedList.filter((r) => r.attempt.percentage < 65).length;
        const maxBand = Math.max(1, topBand, meritBand, baseBand);

        const distHtml = `
            <div class="bar-row">
                <span>85% – 100%</span>
                <div class="bar-track"><div class="bar-fill bar-fill--gold" style="width: ${(topBand / maxBand) * 100}%"></div></div>
                <strong class="tabular" style="text-align: right;">${topBand}</strong>
            </div>
            <div class="bar-row">
                <span>65% – 84%</span>
                <div class="bar-track"><div class="bar-fill" style="width: ${(meritBand / maxBand) * 100}%"></div></div>
                <strong class="tabular" style="text-align: right;">${meritBand}</strong>
            </div>
            <div class="bar-row">
                <span>Below 65%</span>
                <div class="bar-track"><div class="bar-fill" style="width: ${(baseBand / maxBand) * 100}%"></div></div>
                <strong class="tabular" style="text-align: right;">${baseBand}</strong>
            </div>
        `;

        chartsEl.innerHTML = `
            <div class="chart-card"><h2 class="chart-card__title">Class-Wise Breakdown</h2><div class="bar-chart">${classBarsHtml}</div></div>
            <div class="chart-card"><h2 class="chart-card__title">Result Distribution (Attempted)</h2><div class="bar-chart">${distHtml}</div></div>
        `;

        const recent = combinedRecords.slice(0, 6);
        recentBody.innerHTML = recent
            .map((r) => {
                const scoreText = r.attempt ? `${r.attempt.totalScore}/${r.attempt.maxMarks} (${r.attempt.percentage}%)` : "Not Attempted";
                const statusPill = r.attempt
                    ? `<span class="status-pill status-pill--approved">Completed</span>`
                    : `<span class="status-pill status-pill--registered">Registered</span>`;
                return `
                    <tr data-open-student="${escapeHtml(r.registrationId)}">
                        <td class="tabular"><strong>${escapeHtml(r.registrationId)}</strong></td>
                        <td>${escapeHtml(r.fullName)}</td>
                        <td>Class ${escapeHtml(r.currentClass)}</td>
                        <td>${sourceBadgeHtml(r)}</td>
                        <td>${statusPill}</td>
                        <td class="tabular">${escapeHtml(scoreText)}</td>
                    </tr>
                `;
            })
            .join("");

        recentMobile.innerHTML = recent
            .map((r) => {
                const scoreText = r.attempt ? `${r.attempt.totalScore}/${r.attempt.maxMarks} (${r.attempt.percentage}%)` : "Not Attempted";
                return `
                    <div class="mobile-reg-card" data-open-student="${escapeHtml(r.registrationId)}">
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <strong class="tabular" style="color: var(--gold);">${escapeHtml(r.registrationId)}</strong>
                            ${sourceBadgeHtml(r)}
                        </div>
                        <div style="font-weight: 600;">${escapeHtml(r.fullName)} (Class ${escapeHtml(r.currentClass)})</div>
                        <div class="text-muted" style="font-size: 0.82rem;">Score: ${escapeHtml(scoreText)}</div>
                    </div>
                `;
            })
            .join("");
    }

    function renderParticipantsTable() {
        const tbody = qs("#reg-table-body");
        const mobileCards = qs("#reg-mobile-cards");
        if (!tbody || !mobileCards) return;

        const search = (qs("#reg-search")?.value || "").trim().toLowerCase();
        const cls = qs("#reg-filter-class")?.value || "";
        const attFilter = qs("#reg-filter-attempt")?.value || "";

        const rows = combinedRecords.filter((r) => {
            if (cls && String(r.currentClass) !== cls) return false;
            if (attFilter === "attempted" && !r.attempt) return false;
            if (attFilter === "registered" && r.attempt) return false;
            if (search) {
                const hay = `${r.fullName} ${r.registrationId} ${r.schoolName || ""}`.toLowerCase();
                if (!hay.includes(search)) return false;
            }
            return true;
        });

        if (!rows.length) {
            tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; padding: 2rem; color: var(--text-muted);">No matching demo participants.</td></tr>`;
            mobileCards.innerHTML = `<div class="chart-empty">No matching demo participants.</div>`;
            return;
        }

        tbody.innerHTML = rows
            .map((r) => {
                const scoreText = r.attempt ? `${r.attempt.totalScore}/${r.attempt.maxMarks}` : "—";
                const accText = r.attempt ? `${r.attempt.percentage}%` : "Pending";
                return `
                    <tr data-open-student="${escapeHtml(r.registrationId)}">
                        <td class="tabular"><strong>${escapeHtml(r.registrationId)}</strong></td>
                        <td>${escapeHtml(r.fullName)}</td>
                        <td>Class ${escapeHtml(r.currentClass)}</td>
                        <td>${escapeHtml(r.schoolName || "Demo School")}</td>
                        <td>${sourceBadgeHtml(r)}</td>
                        <td class="tabular">${escapeHtml(scoreText)}</td>
                        <td class="tabular">${escapeHtml(accText)}</td>
                    </tr>
                `;
            })
            .join("");

        mobileCards.innerHTML = rows
            .map((r) => {
                const scoreText = r.attempt ? `${r.attempt.totalScore}/${r.attempt.maxMarks} (${r.attempt.percentage}%)` : "Pending";
                return `
                    <div class="mobile-reg-card" data-open-student="${escapeHtml(r.registrationId)}">
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <strong class="tabular" style="color: var(--gold);">${escapeHtml(r.registrationId)}</strong>
                            ${sourceBadgeHtml(r)}
                        </div>
                        <div style="font-weight: 600;">${escapeHtml(r.fullName)}</div>
                        <div class="text-muted" style="font-size: 0.82rem;">Class ${escapeHtml(r.currentClass)} · ${escapeHtml(r.schoolName || "Demo School")}</div>
                        <div class="text-muted" style="font-size: 0.8rem;">Result: ${escapeHtml(scoreText)}</div>
                    </div>
                `;
            })
            .join("");
    }

    function renderQuestionBank() {
        const listEl = qs("#qbank-list");
        if (!listEl) return;

        const letters = ["A", "B", "C", "D"];
        const filtered = BASE_QUESTIONS.filter((q) => currentQbSubject === "All" || q.subject === currentQbSubject);

        listEl.innerHTML = filtered
            .map(
                (q) => `
            <article class="reg-card" style="padding: 1.35rem;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.65rem;">
                    <span class="badge badge--blue">${escapeHtml(q.subject)}</span>
                    <span class="text-muted tabular" style="font-size: 0.8rem;">Q${String(q.id).padStart(2, "0")}</span>
                </div>
                <div style="font-family: var(--font-display); font-weight: 600; font-size: 1.02rem; margin-bottom: 0.75rem;">
                    ${escapeHtml(q.question)}
                </div>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.5rem; margin-bottom: 0.75rem; font-size: 0.86rem;">
                    ${q.options
                        .map(
                            (opt, idx) => `
                        <div style="padding: 0.5rem 0.75rem; border-radius: var(--radius-sm); background: var(--bg-deep); border: 1px solid ${
                            idx === q.correctIndex ? "rgba(74, 222, 128, 0.45)" : "var(--border-hairline)"
                        };">
                            <strong>${letters[idx]}.</strong> ${escapeHtml(opt)}
                        </div>
                    `
                        )
                        .join("")}
                </div>
                <div class="text-muted" style="font-size: 0.84rem;">
                    <strong style="color: var(--success);">Explanation:</strong> ${escapeHtml(q.explanation)}
                </div>
            </article>
        `
            )
            .join("");
    }

    function openStudentDrawer(regId) {
        const r = combinedRecords.find((item) => item.registrationId === regId);
        if (!r) return;

        qs("#drawer-reg-id").textContent = r.registrationId;
        qs("#drawer-student-name").textContent = r.fullName;

        const attHtml = r.attempt
            ? `
            <div class="drawer-kv"><div class="drawer-kv__label">Exam Score</div><div class="drawer-kv__value" style="color: var(--gold);">${r.attempt.totalScore} / ${r.attempt.maxMarks} (${r.attempt.percentage}%)</div></div>
            <div class="drawer-kv"><div class="drawer-kv__label">Time Taken</div><div class="drawer-kv__value">${escapeHtml(formatDuration(r.attempt.timeTakenSeconds))}</div></div>
            <div class="drawer-kv drawer-kv--full"><div class="drawer-kv__label">Breakdown</div><div class="drawer-kv__value">Correct: ${r.attempt.correct} · Incorrect: ${r.attempt.incorrect} · Unattempted: ${r.attempt.unattempted}</div></div>
        `
            : `<div class="drawer-kv drawer-kv--full"><div class="drawer-kv__label">Examination Status</div><div class="drawer-kv__value text-muted">Registered — Exam not attempted yet.</div></div>`;

        qs("#drawer-details-grid").innerHTML = `
            <div class="drawer-kv"><div class="drawer-kv__label">Standard</div><div class="drawer-kv__value">Class ${escapeHtml(r.currentClass)}</div></div>
            <div class="drawer-kv"><div class="drawer-kv__label">Source</div><div class="drawer-kv__value">${r.isMockSample ? "Sample Mock Data" : "Live Browser Session"}</div></div>
            <div class="drawer-kv drawer-kv--full"><div class="drawer-kv__label">School</div><div class="drawer-kv__value">${escapeHtml(r.schoolName || "Demo School")}</div></div>
            <div class="drawer-kv"><div class="drawer-kv__label">City / Area</div><div class="drawer-kv__value">${escapeHtml(r.cityArea || "—")}</div></div>
            <div class="drawer-kv"><div class="drawer-kv__label">Lakshya Student</div><div class="drawer-kv__value">${escapeHtml(r.existingLakshya || "No")}</div></div>
            <div class="drawer-kv"><div class="drawer-kv__label">Mobile</div><div class="drawer-kv__value tabular">${escapeHtml(r.studentPhone || "—")}</div></div>
            <div class="drawer-kv"><div class="drawer-kv__label">DOB</div><div class="drawer-kv__value">${escapeHtml(formatDateDisplay(r.dob))}</div></div>
            ${attHtml}
        `;

        const backdrop = qs("#student-drawer-backdrop");
        backdrop.classList.add("is-open");
        backdrop.setAttribute("aria-hidden", "false");
    }

    function closeStudentDrawer() {
        const backdrop = qs("#student-drawer-backdrop");
        backdrop.classList.remove("is-open");
        backdrop.setAttribute("aria-hidden", "true");
    }

    function refreshAll() {
        buildCombinedDataset();
        renderOverview();
        renderParticipantsTable();
        renderQuestionBank();
    }

    function initEvents() {
        const sidebar = qs("#admin-sidebar");
        const sidebarBackdrop = qs("#admin-sidebar-backdrop");
        const mobileToggle = qs("#mobile-sidebar-toggle");
        const setSidebarOpen = (open) => {
            if (sidebar) sidebar.classList.toggle("is-open", open);
            if (sidebarBackdrop) sidebarBackdrop.classList.toggle("is-open", open);
        };
        if (mobileToggle && sidebar) {
            mobileToggle.addEventListener("click", () => {
                setSidebarOpen(!sidebar.classList.contains("is-open"));
            });
        }
        if (sidebarBackdrop) {
            sidebarBackdrop.addEventListener("click", () => setSidebarOpen(false));
        }

        qsa("[data-admin-view]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const target = btn.getAttribute("data-admin-view");
                qsa("[data-admin-view]").forEach((b) => b.classList.remove("is-active"));
                btn.classList.add("is-active");
                qsa(".admin-section").forEach((sec) => sec.classList.toggle("is-active", sec.id === `view-${target}`));
                setSidebarOpen(false);
            });
        });

        qs("#refresh-data-btn").addEventListener("click", refreshAll);

        qs("#reset-demo-btn").addEventListener("click", () => {
            clearSavedRegistrations();
            localStorage.removeItem("lec_2027_demo_attempts");
            localStorage.removeItem("lec_2027_latest_result");
            localStorage.removeItem("lec_2027_exam_session");
            refreshAll();
        });

        ["#reg-search", "#reg-filter-class", "#reg-filter-attempt"].forEach((sel) => {
            const el = qs(sel);
            if (el) {
                el.addEventListener("input", renderParticipantsTable);
                el.addEventListener("change", renderParticipantsTable);
            }
        });

        qs("#reset-filters-btn").addEventListener("click", () => {
            qs("#reg-search").value = "";
            qs("#reg-filter-class").value = "";
            qs("#reg-filter-attempt").value = "";
            renderParticipantsTable();
        });

        qs("#qbank-filter-tabs").addEventListener("click", (e) => {
            const btn = e.target.closest("[data-qb-subject]");
            if (!btn) return;
            currentQbSubject = btn.getAttribute("data-qb-subject");
            qsa(".pill-tab", qs("#qbank-filter-tabs")).forEach((t) =>
                t.classList.toggle("is-active", t.getAttribute("data-qb-subject") === currentQbSubject)
            );
            renderQuestionBank();
        });

        document.addEventListener("click", (e) => {
            const trigger = e.target.closest("[data-open-student]");
            if (trigger) openStudentDrawer(trigger.getAttribute("data-open-student"));
        });

        qs("#close-drawer-btn").addEventListener("click", closeStudentDrawer);
        qs("#student-drawer-backdrop").addEventListener("click", (e) => {
            if (e.target === qs("#student-drawer-backdrop")) closeStudentDrawer();
        });
    }

    document.addEventListener("DOMContentLoaded", () => {
        initEvents();
        refreshAll();
    });
})();
