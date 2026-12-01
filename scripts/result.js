/**
 * Result Calculation Display & Solution Review for LEC 2027 Prototype
 */
(function () {
    "use strict";

    const LATEST_RESULT_KEY = "lec_2027_latest_result";
    const { qs, qsa, escapeHtml, formatDuration } = window.LECUtils;
    const { getQuestionsForClass } = window.LEC_EXAM_BANK;

    let currentFilter = "all";
    let result = null;
    let questions = [];

    function loadLatestResult() {
        try {
            const raw = localStorage.getItem(LATEST_RESULT_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (err) {
            return null;
        }
    }

    function getIllustrativeBand(pct) {
        if (pct >= 85) {
            return {
                label: "Illustrative Tier: Top Scholar Band",
                note: "Strong command across concepts and reasoning. In a live competition, this tier illustrates Top Performer / Merit consideration."
            };
        }
        if (pct >= 65) {
            return {
                label: "Illustrative Tier: Merit Qualifier Band",
                note: "Solid analytical performance. In a live competition, this tier illustrates Merit Scholar consideration."
            };
        }
        return {
            label: "Illustrative Tier: Participation & Benchmark",
            note: "Review the step-by-step solutions below to identify key focus areas across Mathematics, Science, and Reasoning."
        };
    }

    function renderSolutions() {
        const listEl = qs("#solutions-list");
        if (!listEl || !result) return;

        const letters = ["A", "B", "C", "D"];
        const filtered = questions
            .map((q, idx) => {
                const chosen = result.answers ? result.answers[q.id] : undefined;
                const status =
                    chosen === undefined ? "unattempted" : chosen === q.correctIndex ? "correct" : "incorrect";
                return { q, idx, chosen, status };
            })
            .filter((item) => currentFilter === "all" || item.status === currentFilter);

        if (!filtered.length) {
            listEl.innerHTML = `<div class="review-block" style="text-align: center; color: var(--text-muted);">No questions in this filter.</div>`;
            return;
        }

        listEl.innerHTML = filtered
            .map(({ q, idx, chosen, status }) => {
                const badgeCls =
                    status === "correct"
                        ? "badge--blue"
                        : status === "incorrect"
                        ? ""
                        : "";
                const statusLabel =
                    status === "correct" ? "Correct (+4)" : status === "incorrect" ? "Incorrect (0)" : "Unattempted (0)";
                const chosenText = chosen !== undefined ? `${letters[chosen]}. ${q.options[chosen]}` : "Not Answered";
                const correctText = `${letters[q.correctIndex]}. ${q.options[q.correctIndex]}`;

                return `
                    <article class="solution-card solution-card--${status}">
                        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.5rem; align-items: center;">
                            <span style="font-family: var(--font-display); font-weight: 700; font-size: 0.85rem; color: var(--text-muted);">
                                Q${String(idx + 1).padStart(2, "0")} · ${escapeHtml(q.subject)}
                            </span>
                            <span class="badge ${badgeCls}">${statusLabel}</span>
                        </div>
                        <div style="font-family: var(--font-display); font-weight: 600; font-size: 1.02rem;">
                            ${escapeHtml(q.question)}
                        </div>
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.65rem; font-size: 0.88rem;">
                            <div style="padding: 0.6rem 0.85rem; border-radius: var(--radius-sm); background: var(--bg-deep);">
                                <span class="text-muted">Your Answer: </span>
                                <strong>${escapeHtml(chosenText)}</strong>
                            </div>
                            <div style="padding: 0.6rem 0.85rem; border-radius: var(--radius-sm); background: var(--bg-deep); border: 1px solid rgba(74, 222, 128, 0.28);">
                                <span class="text-muted">Correct Answer: </span>
                                <strong style="color: var(--success);">${escapeHtml(correctText)}</strong>
                            </div>
                        </div>
                        <div class="text-muted" style="font-size: 0.86rem; line-height: 1.55;">
                            <strong style="color: var(--text-white);">Solution:</strong> ${escapeHtml(q.explanation)}
                        </div>
                    </article>
                `;
            })
            .join("");
    }

    function renderResult() {
        const root = qs("#result-root");
        if (!root) return;

        if (!result) {
            root.innerHTML = `
                <div class="reg-card" style="text-align: center; padding: 3rem 1.5rem;">
                    <h1 class="display-md">No Demo Exam Result Found</h1>
                    <p class="text-muted" style="margin: 0.75rem auto 1.5rem; max-width: 48ch;">
                        Complete the short 20-question demo examination to view an automatically calculated score and solution review.
                    </p>
                    <a href="exam-instructions.html" class="btn btn--primary">Launch Demo Examination →</a>
                </div>
            `;
            return;
        }

        const band = getIllustrativeBand(result.percentage);

        root.innerHTML = `
            <div class="result-hero-grid">
                <div class="result-score-box">
                    <div>
                        <span class="badge badge--blue">Candidate Scorecard</span>
                        <h1 class="display-lg" style="margin-top: 0.85rem;">${escapeHtml(result.fullName)}</h1>
                        <p class="text-muted" style="margin-top: 0.25rem;">
                            ${escapeHtml(result.registrationId)} · Class ${escapeHtml(result.currentClass)} · ${escapeHtml(result.schoolName)}
                        </p>
                    </div>

                    <div style="display: flex; flex-wrap: wrap; align-items: baseline; gap: 1.5rem;">
                        <div>
                            <div class="text-muted" style="font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.12em;">Total Score</div>
                            <div class="result-big-score">${result.totalScore} <span style="font-size: 1.25rem; color: var(--text-muted);">/ ${result.maxMarks}</span></div>
                        </div>
                        <div>
                            <div class="text-muted" style="font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.12em;">Percentage</div>
                            <div class="result-big-score" style="color: var(--gold);">${result.percentage}%</div>
                        </div>
                    </div>

                    <div style="padding: 0.9rem 1rem; border-radius: var(--radius-md); background: rgba(8, 13, 26, 0.55); border: 1px solid var(--gold-border);">
                        <div style="font-family: var(--font-display); font-weight: 700; font-size: 0.88rem; color: var(--gold);">
                            ${escapeHtml(band.label)}
                        </div>
                        <p class="text-muted" style="font-size: 0.84rem; margin-top: 0.25rem;">${escapeHtml(band.note)}</p>
                    </div>
                </div>

                <div class="reg-card" style="display: flex; flex-direction: column; justify-content: space-between; gap: 1.25rem;">
                    <h2 class="display-md" style="font-size: 1.2rem;">Attempt Breakdown</h2>
                    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.85rem;">
                        <div class="review-block" style="padding: 1rem;">
                            <div class="text-muted" style="font-size: 0.72rem; text-transform: uppercase;">Correct</div>
                            <div style="font-family: var(--font-display); font-size: 1.65rem; font-weight: 700; color: var(--success);">${result.correct}</div>
                        </div>
                        <div class="review-block" style="padding: 1rem;">
                            <div class="text-muted" style="font-size: 0.72rem; text-transform: uppercase;">Incorrect</div>
                            <div style="font-family: var(--font-display); font-size: 1.65rem; font-weight: 700; color: var(--error);">${result.incorrect}</div>
                        </div>
                        <div class="review-block" style="padding: 1rem;">
                            <div class="text-muted" style="font-size: 0.72rem; text-transform: uppercase;">Unattempted</div>
                            <div style="font-family: var(--font-display); font-size: 1.65rem; font-weight: 700;">${result.unattempted}</div>
                        </div>
                        <div class="review-block" style="padding: 1rem;">
                            <div class="text-muted" style="font-size: 0.72rem; text-transform: uppercase;">Time Taken</div>
                            <div style="font-family: var(--font-display); font-size: 1.45rem; font-weight: 700; color: var(--blue-bright);">${escapeHtml(formatDuration(result.timeTakenSeconds))}</div>
                        </div>
                    </div>

                    <div style="display: flex; flex-wrap: wrap; gap: 0.75rem;">
                        <a href="admin/index.html" class="btn btn--primary btn--sm" style="flex: 1;">Open Demo Admin →</a>
                        <a href="exam-instructions.html" class="btn btn--secondary btn--sm">Retake Demo</a>
                        <a href="index.html" class="btn btn--ghost btn--sm">Home</a>
                    </div>
                </div>
            </div>

            <div class="reg-card">
                <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; margin-bottom: 1.25rem;">
                    <div>
                        <h2 class="display-md" style="font-size: 1.35rem;">Answer Key &amp; Solutions</h2>
                        <p class="text-muted" style="font-size: 0.86rem;">Review each question from your attempt.</p>
                    </div>
                    <div class="pill-tabs" id="solution-filter-tabs">
                        <button type="button" class="pill-tab is-active" data-sol-filter="all">All (${result.totalQuestions})</button>
                        <button type="button" class="pill-tab" data-sol-filter="correct">Correct (${result.correct})</button>
                        <button type="button" class="pill-tab" data-sol-filter="incorrect">Incorrect (${result.incorrect})</button>
                        <button type="button" class="pill-tab" data-sol-filter="unattempted">Unattempted (${result.unattempted})</button>
                    </div>
                </div>

                <div id="solutions-list" style="display: flex; flex-direction: column; gap: 1rem;"></div>
            </div>
        `;

        renderSolutions();

        qs("#solution-filter-tabs").addEventListener("click", (e) => {
            const btn = e.target.closest("[data-sol-filter]");
            if (!btn) return;
            currentFilter = btn.getAttribute("data-sol-filter");
            qsa(".pill-tab", qs("#solution-filter-tabs")).forEach((t) =>
                t.classList.toggle("is-active", t.getAttribute("data-sol-filter") === currentFilter)
            );
            renderSolutions();
        });
    }

    document.addEventListener("DOMContentLoaded", () => {
        result = loadLatestResult();
        if (result) {
            questions = getQuestionsForClass(result.currentClass);
        }
        renderResult();
    });
})();
