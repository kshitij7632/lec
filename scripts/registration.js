/**
 * Multi-Step Registration Flow for LEC 2027 Interactive Prototype
 */
(function () {
    "use strict";

    const cfg = window.LEC_CONFIG;
    const {
        qs,
        qsa,
        escapeHtml,
        formatDateDisplay,
        generateMockRegistrationId,
        saveRegistration,
        getSavedRegistrations,
        clearSavedRegistrations
    } = window.LECUtils;

    let currentStep = 1;
    let isSubmitting = false;

    const form = qs("#lec-registration-form");
    if (!form) return;

    const fieldRules = {
        fullName: (val) => {
            if (!val.trim()) return "Please enter the student's full name.";
            if (val.trim().length < 2) return "Name must be at least 2 characters.";
            return "";
        },
        dob: (val) => {
            if (!val || Number.isNaN(Date.parse(val))) return "Please select a valid date of birth.";
            const year = Number(val.split("-")[0]);
            if (year < 2004 || year > 2016) {
                return "Please enter a valid date of birth for Classes 8–12.";
            }
            return "";
        },
        currentClass: (val) => {
            if (!val) return "Please select your current standard.";
            return "";
        },
        schoolName: (val) => {
            if (!val.trim()) return "Please enter your school or junior college name.";
            return "";
        },
        studentPhone: (val) => {
            const digits = val.replace(/\D/g, "");
            if (!digits) return "Please enter a student mobile number.";
            if (digits.length < 10 || digits.length > 12) return "Enter a valid 10-digit mobile number.";
            return "";
        },
        parentPhone: (val) => {
            const digits = val.replace(/\D/g, "");
            if (!digits) return "Please enter a parent or guardian mobile number.";
            if (digits.length < 10 || digits.length > 12) return "Enter a valid 10-digit mobile number.";
            return "";
        },
        email: (val) => {
            if (!val.trim()) return ""; // Optional
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(val.trim())) return "Please enter a valid email address.";
            return "";
        },
        cityArea: (val) => {
            if (!val.trim()) return "Please enter your city or area.";
            return "";
        },
        examPreference: (val) => {
            if (!val) return "Please select a preferred examination mode.";
            return "";
        }
    };

    function updatePrototypeBanner() {
        const titleEl = qs("#reg-banner-title");
        const descEl = qs("#reg-banner-desc");
        const badgeEl = qs("#reg-status-badge");
        const submitBtn = qs("#submit-reg-btn");

        if (titleEl) titleEl.textContent = "Interactive Presentation Prototype:";
        if (descEl) {
            descEl.textContent =
                "Demo registrations are stored locally in your browser so you can proceed directly to the simulated CBT exam and results.";
        }
        if (badgeEl) {
            badgeEl.textContent = "Demo Mode";
            badgeEl.className = "badge badge--gold";
        }
        if (submitBtn) submitBtn.textContent = "Generate Demo ID & Continue";
    }

    function setFieldError(fieldName, message) {
        const errorEl = qs(`#error-${fieldName}`);
        const inputEl = form.elements[fieldName];
        const wrapper = errorEl ? errorEl.closest(".form-field") : null;

        if (errorEl) errorEl.textContent = message;
        if (wrapper) wrapper.classList.toggle("has-error", Boolean(message));
        if (inputEl && inputEl.setAttribute) {
            inputEl.setAttribute("aria-invalid", message ? "true" : "false");
        }
    }

    function validateStep(stepNumber) {
        let isValid = true;
        let firstInvalidEl = null;

        const stepFields = {
            1: ["fullName", "dob", "currentClass", "schoolName"],
            2: ["studentPhone", "parentPhone", "email"],
            3: ["cityArea", "examPreference"]
        };

        const fields = stepFields[stepNumber] || [];
        fields.forEach((name) => {
            const input = form.elements[name];
            const val = input ? input.value : "";
            const err = fieldRules[name] ? fieldRules[name](val) : "";
            setFieldError(name, err);
            if (err) {
                isValid = false;
                if (!firstInvalidEl && input) firstInvalidEl = input;
            }
        });

        if (stepNumber === 3) {
            const checked = qs('input[name="existingLakshya"]:checked', form);
            if (!checked) {
                setFieldError("existingLakshya", "Please indicate whether you are an existing Lakshya student.");
                isValid = false;
                if (!firstInvalidEl) firstInvalidEl = qs('input[name="existingLakshya"]', form);
            } else {
                setFieldError("existingLakshya", "");
            }
        }

        if (firstInvalidEl && typeof firstInvalidEl.focus === "function") {
            firstInvalidEl.focus();
        }

        return isValid;
    }

    function collectFormData() {
        const existingRadio = qs('input[name="existingLakshya"]:checked', form);
        return {
            fullName: form.elements.fullName.value.trim(),
            dob: form.elements.dob.value,
            currentClass: form.elements.currentClass.value,
            schoolName: form.elements.schoolName.value.trim(),
            studentPhone: form.elements.studentPhone.value.trim(),
            parentPhone: form.elements.parentPhone.value.trim(),
            email: form.elements.email.value.trim(),
            cityArea: form.elements.cityArea.value.trim(),
            examPreference: form.elements.examPreference.value,
            existingLakshya: existingRadio ? existingRadio.value : ""
        };
    }

    function renderReview() {
        const summary = qs("#review-summary");
        if (!summary) return;
        const data = collectFormData();

        summary.innerHTML = `
            <div class="review-block">
                <div class="review-block__head">
                    <span class="review-block__title">Student Info</span>
                    <button type="button" class="review-edit-btn" data-jump-step="1">Edit</button>
                </div>
                <dl class="review-dl">
                    <div class="review-row"><dt>Full Name</dt><dd>${escapeHtml(data.fullName)}</dd></div>
                    <div class="review-row"><dt>Date of Birth</dt><dd>${escapeHtml(formatDateDisplay(data.dob))}</dd></div>
                    <div class="review-row"><dt>Standard</dt><dd>Class ${escapeHtml(data.currentClass)}</dd></div>
                    <div class="review-row"><dt>School</dt><dd>${escapeHtml(data.schoolName)}</dd></div>
                </dl>
            </div>

            <div class="review-block">
                <div class="review-block__head">
                    <span class="review-block__title">Contact Info</span>
                    <button type="button" class="review-edit-btn" data-jump-step="2">Edit</button>
                </div>
                <dl class="review-dl">
                    <div class="review-row"><dt>Student Mobile</dt><dd>${escapeHtml(data.studentPhone)}</dd></div>
                    <div class="review-row"><dt>Parent Mobile</dt><dd>${escapeHtml(data.parentPhone)}</dd></div>
                    <div class="review-row"><dt>Email</dt><dd>${escapeHtml(data.email || "Not provided")}</dd></div>
                </dl>
            </div>

            <div class="review-block review-block--full">
                <div class="review-block__head">
                    <span class="review-block__title">Additional Details</span>
                    <button type="button" class="review-edit-btn" data-jump-step="3">Edit</button>
                </div>
                <dl class="review-dl">
                    <div class="review-row"><dt>City / Area</dt><dd>${escapeHtml(data.cityArea)}</dd></div>
                    <div class="review-row"><dt>Preferred Mode</dt><dd>${escapeHtml(data.examPreference)}</dd></div>
                    <div class="review-row"><dt>Existing Lakshya Student</dt><dd>${escapeHtml(data.existingLakshya)}</dd></div>
                </dl>
            </div>
        `;
    }

    function goToStep(step) {
        currentStep = step;
        const submitErr = qs("#reg-submit-error");
        if (submitErr) submitErr.textContent = "";

        qsa(".reg-step", form).forEach((sec) => {
            const secStep = Number(sec.getAttribute("data-step"));
            sec.classList.toggle("is-active", secStep === step);
        });

        qsa("[data-step-indicator]").forEach((ind) => {
            const indStep = Number(ind.getAttribute("data-step-indicator"));
            ind.classList.toggle("is-active", indStep === step);
            ind.classList.toggle("is-done", indStep < step);
        });

        if (step === 4) {
            renderReview();
        }

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function refreshInspector() {
        const output = qs("#inspector-output");
        if (!output) return;
        const saved = getSavedRegistrations();
        output.textContent = saved.length
            ? JSON.stringify(saved, null, 2)
            : "// No demo registrations saved in localStorage yet.";
    }

    function initQueryPreselect() {
        const params = new URLSearchParams(window.location.search);
        const cls = params.get("class");
        if (cls && form.elements.currentClass) {
            const optionExists = Array.from(form.elements.currentClass.options).some((o) => o.value === cls);
            if (optionExists) {
                form.elements.currentClass.value = cls;
            }
        }
    }

    function showConfirmation(regId) {
        const badgeEl = qs("#confirmed-badge");
        const labelEl = qs("#confirmed-id-label");
        const idEl = qs("#confirmed-reg-id");
        const noteEl = qs("#confirmed-note");

        if (idEl) idEl.textContent = regId;
        if (badgeEl) {
            badgeEl.textContent = "Prototype Confirmation";
            badgeEl.className = "badge badge--gold";
        }
        if (labelEl) labelEl.textContent = "Demo Registration ID";
        if (noteEl) {
            noteEl.textContent =
                "Saved locally in your browser for this interactive presentation. Click below to review the exam instructions and launch the simulated CBT test.";
        }

        goToStep(5);
    }

    function initEvents() {
        updatePrototypeBanner();

        form.addEventListener("click", (e) => {
            const nextBtn = e.target.closest("[data-next-step]");
            if (nextBtn) {
                const target = Number(nextBtn.getAttribute("data-next-step"));
                if (validateStep(currentStep)) {
                    goToStep(target);
                }
                return;
            }

            const prevBtn = e.target.closest("[data-prev-step]");
            if (prevBtn) {
                const target = Number(prevBtn.getAttribute("data-prev-step"));
                goToStep(target);
                return;
            }

            const jumpBtn = e.target.closest("[data-jump-step]");
            if (jumpBtn) {
                const target = Number(jumpBtn.getAttribute("data-jump-step"));
                goToStep(target);
            }
        });

        form.addEventListener("input", (e) => {
            const name = e.target.name;
            if (name && fieldRules[name]) {
                const err = fieldRules[name](e.target.value);
                if (!err) setFieldError(name, "");
            }
        });

        form.addEventListener("change", (e) => {
            if (e.target.name === "existingLakshya") {
                setFieldError("existingLakshya", "");
            }
        });

        form.addEventListener("submit", (e) => {
            e.preventDefault();
            if (isSubmitting) return;

            if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
                return;
            }

            isSubmitting = true;
            const submitBtn = qs("#submit-reg-btn");
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = "Generating Demo ID...";
            }

            const data = collectFormData();
            const regId = generateMockRegistrationId(data.currentClass);
            const record = {
                registrationId: regId,
                edition: cfg.edition,
                prototypeOnly: true,
                status: "Registered",
                submittedAt: new Date().toISOString(),
                ...data
            };

            saveRegistration(record);
            refreshInspector();
            showConfirmation(regId);

            isSubmitting = false;
        });

        const resetBtn = qs("#register-another-btn");
        if (resetBtn) {
            resetBtn.addEventListener("click", () => {
                form.reset();
                isSubmitting = false;
                const submitBtn = qs("#submit-reg-btn");
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = "Generate Demo ID & Continue";
                }
                qsa(".has-error", form).forEach((el) => el.classList.remove("has-error"));
                qsa(".form-error", form).forEach((el) => (el.textContent = ""));
                goToStep(1);
            });
        }

        const toggleInspector = qs("#toggle-inspector-btn");
        const clearInspector = qs("#clear-inspector-btn");
        const output = qs("#inspector-output");

        if (toggleInspector && output) {
            toggleInspector.addEventListener("click", () => {
                const isHidden = output.hasAttribute("hidden");
                if (isHidden) {
                    refreshInspector();
                    output.removeAttribute("hidden");
                    toggleInspector.textContent = "Hide Saved Data";
                    toggleInspector.setAttribute("aria-expanded", "true");
                } else {
                    output.setAttribute("hidden", "");
                    toggleInspector.textContent = "View Saved Data";
                    toggleInspector.setAttribute("aria-expanded", "false");
                }
            });
        }

        if (clearInspector) {
            clearInspector.addEventListener("click", () => {
                clearSavedRegistrations();
                refreshInspector();
            });
        }
    }

    document.addEventListener("DOMContentLoaded", () => {
        initQueryPreselect();
        initEvents();
    });
})();
