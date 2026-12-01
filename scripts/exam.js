/**
 * Interactive CBT Examination Engine for LEC 2027 Prototype
 */
(function () {
    "use strict";

    const SESSION_KEY = "lec_2027_exam_session";
    const LATEST_RESULT_KEY = "lec_2027_latest_result";

    const { qs, qsa, escapeHtml, padZero, getActiveCandidate, setActiveCandidate, generateMockRegistrationId, saveDemoAttempt } = window.LECUtils;
    const { EXAM_META, getQuestionsForClass } = window.LEC_EXAM_BANK;

    let candidate = getActiveCandidate();
    if (!candidate) {
        candidate = {
            registrationId: generateMockRegistrationId("10"),
            fullName: "Demo Presenter",
            currentClass: "10",
            schoolName: "Demo School",
            cityArea: "Presentation Mode",
            existingLakshya: "No",
            prototypeOnly: true
        };
        setActiveCandidate(candidate);
    }

    const questions = getQuestionsForClass(candidate.currentClass);
    const totalSeconds = EXAM_META.durationMinutes * 60;

    // State
    let state = {
        currentIndex: 0,
        answers: {}, // { [questionId]: optionIndex }
        marked: {}, // { [questionId]: boolean }
        visited: { [questions[0].id]: true },
        remainingSeconds: totalSeconds,
        startedAt: Date.now()
    };

    let timerInterval = null;
    let hasSubmitted = false;

    function loadSavedSession() {
        try {
            const raw = localStorage.getItem(SESSION_KEY);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            if (parsed && parsed.candidateId === candidate.registrationId && parsed.state && parsed.state.remainingSeconds > 0) {
                state = parsed.state;
            }
        } catch (err) {
            // Ignore corrupt session
        }
    }

    function persistSession() {
        try {
            localStorage.setItem(
                SESSION_KEY,
                JSON.stringify({
                    candidateId: candidate.registrationId,
                    state
                })
            );
        } catch (err) {
            // Ignore storage errors
        }
    }

    function renderCandidateHeader() {
        const nameEl = qs("#cbt-candidate-name");
        const metaEl = qs("#cbt-candidate-meta");
        if (nameEl) nameEl.textContent = candidate.fullName;
        if (metaEl) metaEl.textContent = `${candidate.registrationId} · Class ${candidate.currentClass}`;
    }

    function getQuestionStateClass(qId) {
        const isAnswered = state.answers[qId] !== undefined;
        const isMarked = Boolean(state.marked[qId]);
        const isVisited = Boolean(state.visited[qId]);

        if (isAnswered && isMarked) return "state-answered-review";
        if (isMarked) return "state-review";
        if (isAnswered) return "state-answered";
        if (isVisited) return "state-not-answered";
        return "";
    }

    function computeCounts() {
        let answered = 0;
        let marked = 0;
        let notAnswered = 0;
        let notVisited = 0;

        questions.forEach((q) => {
            const hasAns = state.answers[q.id] !== undefined;
            const isM = Boolean(state.marked[q.id]);
            const isV = Boolean(state.visited[q.id]);
            if (hasAns) answered++;
            if (isM) marked++;
            if (!hasAns && isV) notAnswered++;
            if (!isV) notVisited++;
        });

        return { answered, marked, notAnswered, notVisited };
    }

    function renderPalette() {
        const grid = qs("#cbt-palette-grid");
        const stats = qs("#cbt-stats-mini");
        if (!grid || !stats) return;

        const counts = computeCounts();
        stats.innerHTML = `
            <div class="cbt-stat-pill"><span>Answered</span><strong style="color: var(--blue-bright);">${counts.answered}</strong></div>
            <div class="cbt-stat-pill"><span>Marked</span><strong style="color: var(--gold);">${counts.marked}</strong></div>
            <div class="cbt-stat-pill"><span>Not Answered</span><strong style="color: var(--error);">${counts.notAnswered}</strong></div>
            <div class="cbt-stat-pill"><span>Not Visited</span><strong>${counts.notVisited}</strong></div>
        `;

        grid.innerHTML = questions
            .map((q, idx) => {
                const stateCls = getQuestionStateClass(q.id);
                const currentCls = idx === state.currentIndex ? "is-current" : "";
                return `
                    <button type="button"
                        class="palette-btn ${stateCls} ${currentCls}"
                        data-jump-q="${idx}"
                        aria-label="Question ${idx + 1}">
                        ${padZero(idx + 1)}
                    </button>
                `;
            })
            .join("");
    }

    function renderQuestion() {
        const q = questions[state.currentIndex];
        state.visited[q.id] = true;
        persistSession();

        qs("#cbt-q-number").textContent = `Question ${padZero(state.currentIndex + 1)} of ${questions.length}`;
        qs("#cbt-q-subject").textContent = q.subject;
        qs("#cbt-q-stem").textContent = q.question;

        const selectedIdx = state.answers[q.id];
        const letters = ["A", "B", "C", "D"];

        qs("#cbt-options").innerHTML = q.options
            .map((opt, idx) => {
                const isSelected = selectedIdx === idx;
                return `
                    <button type="button"
                        class="cbt-option ${isSelected ? "is-selected" : ""}"
                        role="radio"
                        aria-checked="${isSelected}"
                        data-select-option="${idx}">
                        <span class="cbt-option__key">${letters[idx]}</span>
                        <span class="cbt-option__text">${escapeHtml(opt)}</span>
                    </button>
                `;
            })
            .join("");

        const prevBtn = qs("#btn-prev");
        if (prevBtn) prevBtn.disabled = state.currentIndex === 0;

        const reviewBtn = qs("#btn-review");
        if (reviewBtn) {
            reviewBtn.textContent = state.marked[q.id] ? "Unmark & Next" : "Mark for Review & Next";
        }

        const nextBtn = qs("#btn-save-next");
        if (nextBtn) {
            nextBtn.textContent = state.currentIndex === questions.length - 1 ? "Save Response" : "Save & Next →";
        }

        renderPalette();
    }

    function updateTimerDisplay() {
        const timerBox = qs("#cbt-timer");
        const display = qs("#cbt-timer-display");
        if (!display || !timerBox) return;

        const mins = Math.floor(state.remainingSeconds / 60);
        const secs = state.remainingSeconds % 60;
        display.textContent = `${padZero(mins)}:${padZero(secs)}`;

        timerBox.classList.toggle("is-warning", state.remainingSeconds <= 180 && state.remainingSeconds > 60);
        timerBox.classList.toggle("is-danger", state.remainingSeconds <= 60);
    }

    function startTimer() {
        updateTimerDisplay();
        timerInterval = setInterval(() => {
            if (hasSubmitted) return;
            state.remainingSeconds = Math.max(0, state.remainingSeconds - 1);
            updateTimerDisplay();
            persistSession();

            if (state.remainingSeconds <= 0) {
                clearInterval(timerInterval);
                finalizeExam(true);
            }
        }, 1000);
    }

    function openSubmitModal() {
        const modal = qs("#submit-modal");
        const summary = qs("#submit-summary-counts");
        if (!modal || !summary) return;

        const counts = computeCounts();
        const unanswered = questions.length - counts.answered;

        summary.innerHTML = `
            <div class="review-block" style="padding: 0.85rem; text-align: center;">
                <div class="text-muted" style="font-size: 0.7rem; text-transform: uppercase;">Answered</div>
                <div style="font-family: var(--font-display); font-size: 1.4rem; font-weight: 700; color: var(--blue-bright);">${counts.answered}</div>
            </div>
            <div class="review-block" style="padding: 0.85rem; text-align: center;">
                <div class="text-muted" style="font-size: 0.7rem; text-transform: uppercase;">Unanswered</div>
                <div style="font-family: var(--font-display); font-size: 1.4rem; font-weight: 700; color: var(--error);">${unanswered}</div>
            </div>
            <div class="review-block" style="padding: 0.85rem; text-align: center;">
                <div class="text-muted" style="font-size: 0.7rem; text-transform: uppercase;">Marked</div>
                <div style="font-family: var(--font-display); font-size: 1.4rem; font-weight: 700; color: var(--gold);">${counts.marked}</div>
            </div>
        `;

        modal.classList.add("is-open");
        modal.setAttribute("aria-hidden", "false");
    }

    function closeSubmitModal() {
        const modal = qs("#submit-modal");
        if (!modal) return;
        modal.classList.remove("is-open");
        modal.setAttribute("aria-hidden", "true");
    }

    function finalizeExam(autoSubmitted = false) {
        if (hasSubmitted) return;
        hasSubmitted = true;
        if (timerInterval) clearInterval(timerInterval);

        let correct = 0;
        let incorrect = 0;
        let unattempted = 0;

        questions.forEach((q) => {
            const chosen = state.answers[q.id];
            if (chosen === undefined) {
                unattempted++;
            } else if (chosen === q.correctIndex) {
                correct++;
            } else {
                incorrect++;
            }
        });

        const totalScore = correct * EXAM_META.marksPerQuestion;
        const maxMarks = questions.length * EXAM_META.marksPerQuestion;
        const percentage = Number(((totalScore / maxMarks) * 100).toFixed(1));
        const timeTakenSeconds = Math.max(1, totalSeconds - state.remainingSeconds);

        const resultRecord = {
            attemptId: `ATT-${Date.now().toString(36).toUpperCase()}`,
            registrationId: candidate.registrationId,
            fullName: candidate.fullName,
            currentClass: String(candidate.currentClass),
            schoolName: candidate.schoolName || "Demo School",
            cityArea: candidate.cityArea || "Demo",
            existingLakshya: candidate.existingLakshya || "No",
            totalQuestions: questions.length,
            correct,
            incorrect,
            unattempted,
            totalScore,
            maxMarks,
            percentage,
            timeTakenSeconds,
            autoSubmitted,
            answers: state.answers,
            submittedAt: new Date().toISOString()
        };

        saveDemoAttempt(resultRecord);
        localStorage.setItem(LATEST_RESULT_KEY, JSON.stringify(resultRecord));
        localStorage.removeItem(SESSION_KEY);

        window.location.href = "result.html";
    }

    function initEvents() {
        qs("#cbt-options").addEventListener("click", (e) => {
            const btn = e.target.closest("[data-select-option]");
            if (!btn) return;
            const optIdx = Number(btn.getAttribute("data-select-option"));
            const q = questions[state.currentIndex];
            state.answers[q.id] = optIdx;
            renderQuestion();
        });

        const paletteToggle = qs("#cbt-palette-toggle");
        const paletteDrawer = qs("#cbt-palette-drawer");
        const paletteBackdrop = qs("#cbt-palette-backdrop");
        const paletteClose = qs("#cbt-palette-close");

        const setPaletteOpen = (open) => {
            if (!paletteDrawer || !paletteBackdrop) return;
            paletteDrawer.classList.toggle("is-open", open);
            paletteBackdrop.classList.toggle("is-open", open);
            if (paletteToggle) paletteToggle.setAttribute("aria-expanded", String(open));
        };

        if (paletteToggle) {
            paletteToggle.addEventListener("click", () => {
                const isOpen = paletteDrawer && paletteDrawer.classList.contains("is-open");
                setPaletteOpen(!isOpen);
            });
        }
        if (paletteClose) paletteClose.addEventListener("click", () => setPaletteOpen(false));
        if (paletteBackdrop) paletteBackdrop.addEventListener("click", () => setPaletteOpen(false));

        qs("#cbt-palette-grid").addEventListener("click", (e) => {
            const btn = e.target.closest("[data-jump-q]");
            if (!btn) return;
            state.currentIndex = Number(btn.getAttribute("data-jump-q"));
            renderQuestion();
            setPaletteOpen(false);
        });

        qs("#btn-prev").addEventListener("click", () => {
            if (state.currentIndex > 0) {
                state.currentIndex--;
                renderQuestion();
            }
        });

        qs("#btn-clear").addEventListener("click", () => {
            const q = questions[state.currentIndex];
            delete state.answers[q.id];
            renderQuestion();
        });

        qs("#btn-review").addEventListener("click", () => {
            const q = questions[state.currentIndex];
            state.marked[q.id] = !state.marked[q.id];
            if (state.currentIndex < questions.length - 1) {
                state.currentIndex++;
            }
            renderQuestion();
        });

        qs("#btn-save-next").addEventListener("click", () => {
            if (state.currentIndex < questions.length - 1) {
                state.currentIndex++;
            }
            renderQuestion();
        });

        qs("#cbt-submit-trigger").addEventListener("click", openSubmitModal);
        qs("#cbt-submit-palette").addEventListener("click", openSubmitModal);
        qs("#close-submit-modal").addEventListener("click", closeSubmitModal);
        qs("#cancel-submit-btn").addEventListener("click", closeSubmitModal);
        qs("#confirm-submit-btn").addEventListener("click", () => finalizeExam(false));
    }

    document.addEventListener("DOMContentLoaded", () => {
        loadSavedSession();
        renderCandidateHeader();
        renderQuestion();
        initEvents();
        startTimer();
    });
})();
