// ======================================
// 1. API CONFIGURATION & STATE
// ======================================

const API_BASE_URL =
    window.location.protocol.startsWith("http") &&
    (window.location.port === "5000" ||
        (window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1"))
        ? `${window.location.origin}/api`
        : "http://localhost:5000/api";

const ITEMS_PER_PAGE = 9;

let currentPage = 1;
let totalPages = 1;
let availableInternships = [];
let searchDebounceTimer = null;
let activeModalInternship = null;
let lastFocusedElement = null;

// ======================================
// 2. GET HTML ELEMENTS
// ======================================

const internshipList = document.getElementById("internshipList");
const searchInput = document.getElementById("searchInput");
const domainFilter = document.getElementById("domainFilter");
const locationFilter = document.getElementById("locationFilter");
const clearBtn = document.getElementById("clearBtn");
const resetBtn = document.getElementById("resetBtn");
const retryBtn = document.getElementById("retryBtn");
const resultCount = document.getElementById("resultCount");
const loadingState = document.getElementById("loadingState");
const emptyState = document.getElementById("emptyState");
const errorState = document.getElementById("errorState");
const errorMessage = document.getElementById("errorMessage");

const statOpportunities = document.getElementById("statOpportunities");
const statCompanies = document.getElementById("statCompanies");
const statDomains = document.getElementById("statDomains");

const paginationControls = document.getElementById("paginationControls");
const prevPageBtn = document.getElementById("prevPageBtn");
const nextPageBtn = document.getElementById("nextPageBtn");
const pageInfo = document.getElementById("pageInfo");

// Modal Elements
const internshipModal = document.getElementById("internshipModal");
const modalDomain = document.getElementById("modalDomain");
const modalTitle = document.getElementById("modalTitle");
const modalCompany = document.getElementById("modalCompany");
const modalDescription = document.getElementById("modalDescription");
const modalMeta = document.getElementById("modalMeta");
const modalSkills = document.getElementById("modalSkills");
const closeModalBtn = document.getElementById("closeModalBtn");
const modalDismissBtn = document.getElementById("modalDismissBtn");
const modalApplyBtn = document.getElementById("modalApplyBtn");

// Application Form Elements
const applicationForm = document.getElementById("applicationForm");
const internshipSelect = document.getElementById("internshipSelect");
const applicantName = document.getElementById("applicantName");
const applicantEmail = document.getElementById("applicantEmail");
const applicantPhone = document.getElementById("applicantPhone");
const applicantEducation = document.getElementById("applicantEducation");
const applicantSkills = document.getElementById("applicantSkills");
const submitApplicationBtn = document.getElementById("submitApplicationBtn");
const resetFormBtn = document.getElementById("resetFormBtn");
const formSuccess = document.getElementById("formSuccess");
const formError = document.getElementById("formError");

// ======================================
// 3. UI STATE HELPERS
// ======================================

function showLoadingState() {
    loadingState.hidden = false;
    internshipList.innerHTML = "";
    emptyState.hidden = true;
    errorState.hidden = true;
    paginationControls.hidden = true;
    resultCount.textContent = "Loading internships...";
}

function showEmptyState() {
    loadingState.hidden = true;
    internshipList.innerHTML = "";
    errorState.hidden = true;
    emptyState.hidden = false;
    paginationControls.hidden = true;
    resultCount.textContent = "0 internship(s) found";
}

function showErrorState(message) {
    loadingState.hidden = true;
    internshipList.innerHTML = "";
    emptyState.hidden = true;
    errorState.hidden = false;
    paginationControls.hidden = true;
    errorMessage.textContent =
        message || "Unable to load internships. Please ensure the backend server is running.";
    resultCount.textContent = "Unable to load internships";
}

function formatStipend(stipend) {
    const numeric = Number(stipend);
    if (!Number.isFinite(numeric) || numeric <= 0) {
        return "Unpaid";
    }
    return `₹${numeric.toLocaleString("en-IN")}/month`;
}

function formatSkillsList(skills) {
    if (Array.isArray(skills)) {
        return skills;
    }
    if (typeof skills === "string") {
        return skills
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean);
    }
    return [];
}

function formatSkillsText(skills) {
    return formatSkillsList(skills).join(", ");
}

function updateHeroStats(internships) {
    if (!Array.isArray(internships)) return;
    const companies = new Set(internships.map((item) => item.company).filter(Boolean));
    const domains = new Set(internships.map((item) => item.domain).filter(Boolean));

    statOpportunities.textContent = String(internships.length);
    statCompanies.textContent = String(companies.size);
    statDomains.textContent = String(domains.size);
}

// ======================================
// 4. DISPLAY INTERNSHIP CARDS (SAFE DOM)
// ======================================

function createDetailBadge(icon, text) {
    const span = document.createElement("span");
    span.className = "detail-item";

    const iconSpan = document.createElement("span");
    iconSpan.setAttribute("aria-hidden", "true");
    iconSpan.textContent = `${icon} `;

    span.appendChild(iconSpan);
    span.appendChild(document.createTextNode(text));
    return span;
}

function displayInternships(data) {
    loadingState.hidden = true;
    emptyState.hidden = true;
    errorState.hidden = true;
    internshipList.innerHTML = "";

    data.forEach(function (internship) {
        const card = document.createElement("article");
        card.className = "internship-card";

        // Card Top (Logo + Badge)
        const cardTop = document.createElement("div");
        cardTop.className = "card-top";

        const logo = document.createElement("div");
        logo.className = "company-logo";
        logo.setAttribute("aria-hidden", "true");
        logo.textContent = internship.company
            ? internship.company.trim().charAt(0).toUpperCase()
            : "I";

        const badge = document.createElement("span");
        badge.className = "badge";
        badge.textContent = internship.domain || "Internship";

        cardTop.appendChild(logo);
        cardTop.appendChild(badge);

        // Title, Company, Description
        const titleEl = document.createElement("h3");
        titleEl.textContent = internship.title;

        const companyEl = document.createElement("p");
        companyEl.className = "company-name";
        companyEl.textContent = internship.company;

        const descEl = document.createElement("p");
        descEl.className = "card-description";
        descEl.textContent = internship.description;

        // Details
        const detailsDiv = document.createElement("div");
        detailsDiv.className = "card-details";
        detailsDiv.appendChild(createDetailBadge("📍", internship.location));
        detailsDiv.appendChild(createDetailBadge("⏳", internship.duration));
        detailsDiv.appendChild(createDetailBadge("💻", formatSkillsText(internship.skills)));

        // Card Bottom (Stipend + View Details + Apply Button)
        const cardBottom = document.createElement("div");
        cardBottom.className = "card-bottom";

        const stipendEl = document.createElement("span");
        stipendEl.className = "stipend";
        stipendEl.textContent = formatStipend(internship.stipend);

        const actionsWrap = document.createElement("div");
        actionsWrap.className = "card-actions";

        const detailsBtn = document.createElement("button");
        detailsBtn.type = "button";
        detailsBtn.className = "details-btn";
        detailsBtn.dataset.id = String(internship.id);
        detailsBtn.setAttribute(
            "aria-label",
            `View details for ${internship.title} at ${internship.company}`
        );
        detailsBtn.textContent = "Details";

        const applyBtn = document.createElement("button");
        applyBtn.type = "button";
        applyBtn.className = "apply-btn";
        applyBtn.dataset.id = String(internship.id);
        applyBtn.setAttribute(
            "aria-label",
            `Apply for ${internship.title} at ${internship.company}`
        );
        applyBtn.textContent = "Apply Now →";

        actionsWrap.appendChild(detailsBtn);
        actionsWrap.appendChild(applyBtn);

        cardBottom.appendChild(stipendEl);
        cardBottom.appendChild(actionsWrap);

        card.appendChild(cardTop);
        card.appendChild(titleEl);
        card.appendChild(companyEl);
        card.appendChild(descEl);
        card.appendChild(detailsDiv);
        card.appendChild(cardBottom);

        internshipList.appendChild(card);
    });
}

function updatePaginationUI(pagination) {
    if (!pagination || pagination.totalPages <= 1) {
        paginationControls.hidden = true;
        return;
    }

    currentPage = pagination.currentPage;
    totalPages = pagination.totalPages;

    pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
    prevPageBtn.disabled = currentPage <= 1;
    nextPageBtn.disabled = currentPage >= totalPages;
    paginationControls.hidden = false;
}

// ======================================
// 5. INTERNSHIP DETAILS MODAL
// ======================================

function openInternshipModal(internship, triggerButton) {
    if (!internship) return;

    activeModalInternship = internship;
    lastFocusedElement = triggerButton || document.activeElement;

    modalDomain.textContent = internship.domain;
    modalTitle.textContent = internship.title;
    modalCompany.textContent = internship.company;
    modalDescription.textContent = internship.description;

    modalMeta.innerHTML = "";
    modalMeta.appendChild(createDetailBadge("📍", internship.location));
    modalMeta.appendChild(createDetailBadge("⏳", internship.duration));
    modalMeta.appendChild(createDetailBadge("💰", formatStipend(internship.stipend)));

    modalSkills.innerHTML = "";
    formatSkillsList(internship.skills).forEach(function (skill) {
        const tag = document.createElement("span");
        tag.className = "modal-skill-tag";
        tag.textContent = skill;
        modalSkills.appendChild(tag);
    });

    internshipModal.hidden = false;
    closeModalBtn.focus();
}

function closeInternshipModal(restoreFocus = true) {
    if (internshipModal.hidden) return;
    internshipModal.hidden = true;
    activeModalInternship = null;

    if (restoreFocus && lastFocusedElement && typeof lastFocusedElement.focus === "function") {
        lastFocusedElement.focus();
    }
    lastFocusedElement = null;
}

function selectInternshipForApplication(internshipId) {
    if (internshipId) {
        internshipSelect.value = String(internshipId);
        clearFieldError(internshipSelect, "internshipError");
    }

    document.getElementById("apply").scrollIntoView({ behavior: "smooth" });
    setTimeout(function () {
        applicantName.focus();
    }, 300);
}

// ======================================
// 6. FETCH INTERNSHIPS FROM BACKEND API
// ======================================

async function fetchInternships(page = 1, shouldScrollToTop = false) {
    showLoadingState();

    const params = new URLSearchParams({
        page: String(page),
        limit: String(ITEMS_PER_PAGE)
    });

    const searchValue = searchInput.value.trim();
    const selectedDomain = domainFilter.value;
    const selectedLocation = locationFilter.value;

    if (searchValue.length > 0) {
        params.append("search", searchValue);
    }

    if (selectedDomain && selectedDomain !== "all") {
        params.append("domain", selectedDomain);
    }

    if (selectedLocation && selectedLocation !== "all") {
        params.append("location", selectedLocation);
    }

    try {
        const response = await fetch(`${API_BASE_URL}/internships?${params.toString()}`);

        let payload = null;
        try {
            payload = await response.json();
        } catch {
            throw new Error("Received an invalid response from the server.");
        }

        if (!response.ok || !payload.success) {
            throw new Error(
                (payload && payload.message) || `Server returned status ${response.status}`
            );
        }

        const records = Array.isArray(payload.data) ? payload.data : [];
        const pagination = payload.pagination || {
            currentPage: 1,
            totalRecords: records.length,
            totalPages: 1
        };

        resultCount.textContent = `${pagination.totalRecords} internship(s) found`;

        if (records.length === 0) {
            showEmptyState();
        } else {
            displayInternships(records);
            updatePaginationUI(pagination);
        }

        if (shouldScrollToTop) {
            document.getElementById("internships").scrollIntoView({ behavior: "smooth" });
        }
    } catch (error) {
        console.error("Failed to fetch internships:", error);
        const friendlyMessage =
            error.name === "TypeError"
                ? `Cannot connect to ${API_BASE_URL.replace(/\/api$/, "")}. Please start the Express backend server and click Try Again.`
                : error.message;
        showErrorState(friendlyMessage);
    }
}

async function loadInternshipDropdownOptions() {
    const previouslySelected = internshipSelect.value;

    try {
        const response = await fetch(`${API_BASE_URL}/internships?page=1&limit=100`);
        const payload = await response.json();

        if (!response.ok || !payload.success || !Array.isArray(payload.data)) {
            throw new Error("Unable to populate internship options");
        }

        availableInternships = payload.data;
        updateHeroStats(availableInternships);

        internshipSelect.innerHTML = "";

        const placeholderOption = document.createElement("option");
        placeholderOption.value = "";
        placeholderOption.textContent = "-- Select an internship --";
        internshipSelect.appendChild(placeholderOption);

        availableInternships.forEach(function (item) {
            const option = document.createElement("option");
            option.value = String(item.id);
            option.textContent = `${item.title} — ${item.company} (${item.location})`;
            internshipSelect.appendChild(option);
        });

        if (previouslySelected) {
            internshipSelect.value = previouslySelected;
        }
    } catch (error) {
        console.error("Dropdown load error:", error);
        internshipSelect.innerHTML = "";
        const fallbackOption = document.createElement("option");
        fallbackOption.value = "";
        fallbackOption.textContent = "-- Unable to load internships (retry above) --";
        internshipSelect.appendChild(fallbackOption);
    }
}

// ======================================
// 7. CLEAR FILTERS & CARD BUTTON HANDLERS
// ======================================

function clearFilters() {
    searchInput.value = "";
    domainFilter.value = "all";
    locationFilter.value = "all";
    currentPage = 1;
    fetchInternships(1);
}

internshipList.addEventListener("click", function (event) {
    const applyButton = event.target.closest(".apply-btn");
    if (applyButton) {
        selectInternshipForApplication(applyButton.dataset.id);
        return;
    }

    const detailsButton = event.target.closest(".details-btn");
    if (detailsButton) {
        const internshipId = Number(detailsButton.dataset.id);
        const match = availableInternships.find((item) => item.id === internshipId);
        if (match) {
            openInternshipModal(match, detailsButton);
        } else {
            fetch(`${API_BASE_URL}/internships/${internshipId}`)
                .then((res) => res.json())
                .then((json) => {
                    if (json && json.success && json.data) {
                        openInternshipModal(json.data, detailsButton);
                    }
                })
                .catch((err) => console.error("Modal fetch error:", err));
        }
    }
});

closeModalBtn.addEventListener("click", function () {
    closeInternshipModal(true);
});

modalDismissBtn.addEventListener("click", function () {
    closeInternshipModal(true);
});

modalApplyBtn.addEventListener("click", function () {
    const targetId = activeModalInternship ? activeModalInternship.id : null;
    closeInternshipModal(false);
    selectInternshipForApplication(targetId);
});

internshipModal.addEventListener("click", function (event) {
    if (event.target === internshipModal) {
        closeInternshipModal(true);
    }
});

document.addEventListener("keydown", function (event) {
    if (internshipModal.hidden) return;

    if (event.key === "Escape") {
        closeInternshipModal(true);
        return;
    }

    if (event.key === "Tab") {
        const focusable = internshipModal.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const firstEl = focusable[0];
        const lastEl = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === firstEl) {
            event.preventDefault();
            lastEl.focus();
        } else if (!event.shiftKey && document.activeElement === lastEl) {
            event.preventDefault();
            firstEl.focus();
        }
    }
});

// ======================================
// 8. APPLICATION FORM VALIDATION & SUBMIT
// ======================================

function setFieldError(inputEl, errorElId, message) {
    const errorEl = document.getElementById(errorElId);
    if (message) {
        inputEl.classList.add("input-invalid");
        inputEl.setAttribute("aria-invalid", "true");
        errorEl.textContent = message;
        return false;
    }

    inputEl.classList.remove("input-invalid");
    inputEl.removeAttribute("aria-invalid");
    errorEl.textContent = "";
    return true;
}

function clearFieldError(inputEl, errorElId) {
    setFieldError(inputEl, errorElId, "");
}

function validateInternshipField() {
    const value = internshipSelect.value.trim();
    if (!/^[1-9]\d*$/.test(value)) {
        return setFieldError(internshipSelect, "internshipError", "Please select an internship.");
    }
    return setFieldError(internshipSelect, "internshipError", "");
}

function validateNameField() {
    const value = applicantName.value.trim();
    if (value.length < 2 || value.length > 100) {
        return setFieldError(
            applicantName,
            "nameError",
            "Full name must be between 2 and 100 characters."
        );
    }
    return setFieldError(applicantName, "nameError", "");
}

function validateEmailField() {
    const value = applicantEmail.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(value)) {
        return setFieldError(
            applicantEmail,
            "emailError",
            "Please enter a valid email address (e.g. name@example.com)."
        );
    }
    return setFieldError(applicantEmail, "emailError", "");
}

function validatePhoneField() {
    const value = applicantPhone.value.trim();
    const phonePattern = /^[+\d][\d\s\-()]{7,19}$/;
    const digitCount = value.replace(/\D/g, "").length;
    if (!phonePattern.test(value) || digitCount < 10 || digitCount > 15) {
        return setFieldError(
            applicantPhone,
            "phoneError",
            "Please enter a valid phone number (10 to 15 digits)."
        );
    }
    return setFieldError(applicantPhone, "phoneError", "");
}

function validateEducationField() {
    const value = applicantEducation.value.trim();
    if (value.length < 2 || value.length > 150) {
        return setFieldError(
            applicantEducation,
            "educationError",
            "Education details must be between 2 and 150 characters."
        );
    }
    return setFieldError(applicantEducation, "educationError", "");
}

function validateSkillsField() {
    const skillsList = applicantSkills.value
        .split(",")
        .map((skill) => skill.trim())
        .filter((skill) => skill.length > 0);

    if (skillsList.length === 0) {
        return setFieldError(
            applicantSkills,
            "skillsError",
            "Please list at least one skill (e.g. HTML, CSS, JavaScript)."
        );
    }
    return setFieldError(applicantSkills, "skillsError", "");
}

function validateAllFormFields() {
    const validators = [
        { el: internshipSelect, valid: validateInternshipField() },
        { el: applicantName, valid: validateNameField() },
        { el: applicantEmail, valid: validateEmailField() },
        { el: applicantPhone, valid: validatePhoneField() },
        { el: applicantEducation, valid: validateEducationField() },
        { el: applicantSkills, valid: validateSkillsField() }
    ];

    const firstInvalid = validators.find((item) => !item.valid);
    if (firstInvalid) {
        firstInvalid.el.focus();
        return false;
    }
    return true;
}

function hideFormFeedback() {
    formSuccess.hidden = true;
    formSuccess.textContent = "";
    formError.hidden = true;
    formError.textContent = "";
}

function resetApplicationForm(keepMessages = false) {
    applicationForm.reset();
    clearFieldError(internshipSelect, "internshipError");
    clearFieldError(applicantName, "nameError");
    clearFieldError(applicantEmail, "emailError");
    clearFieldError(applicantPhone, "phoneError");
    clearFieldError(applicantEducation, "educationError");
    clearFieldError(applicantSkills, "skillsError");
    if (!keepMessages) {
        hideFormFeedback();
    }
}

applicationForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    hideFormFeedback();

    if (!validateAllFormFields()) {
        formError.textContent = "Please fix the highlighted validation errors before submitting.";
        formError.hidden = false;
        return;
    }

    const requestBody = {
        internship_id: Number(internshipSelect.value),
        applicant_name: applicantName.value.trim(),
        email: applicantEmail.value.trim(),
        phone: applicantPhone.value.trim(),
        education: applicantEducation.value.trim(),
        skills: applicantSkills.value.trim()
    };

    submitApplicationBtn.disabled = true;
    submitApplicationBtn.textContent = "Submitting Application...";

    try {
        const response = await fetch(`${API_BASE_URL}/applications`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(requestBody)
        });

        let payload = null;
        try {
            payload = await response.json();
        } catch {
            throw new Error("Received an invalid response from the server.");
        }

        if (!response.ok || !payload.success) {
            throw new Error(
                (payload && payload.message) || "Failed to submit your application."
            );
        }

        const created = payload.data;
        resetApplicationForm(true);
        formSuccess.textContent =
            `${payload.message}. Reference ID: #${created.id}.`;
        formSuccess.hidden = false;
    } catch (error) {
        console.error("Application submission error:", error);
        const friendlyMessage =
            error.name === "TypeError"
                ? `Cannot connect to ${API_BASE_URL.replace(/\/api$/, "")}. Please make sure the backend server is running.`
                : error.message;
        formError.textContent = friendlyMessage;
        formError.hidden = false;
    } finally {
        submitApplicationBtn.disabled = false;
        submitApplicationBtn.textContent = "Submit Application →";
    }
});

// Live validation feedback on input/blur
internshipSelect.addEventListener("change", validateInternshipField);
applicantName.addEventListener("blur", validateNameField);
applicantEmail.addEventListener("blur", validateEmailField);
applicantPhone.addEventListener("blur", validatePhoneField);
applicantEducation.addEventListener("blur", validateEducationField);
applicantSkills.addEventListener("blur", validateSkillsField);
resetFormBtn.addEventListener("click", function () {
    resetApplicationForm(false);
});

// ======================================
// 9. FILTER, PAGINATION & RETRY LISTENERS
// ======================================

searchInput.addEventListener("input", function () {
    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(function () {
        currentPage = 1;
        fetchInternships(1);
    }, 250);
});

domainFilter.addEventListener("change", function () {
    currentPage = 1;
    fetchInternships(1);
});

locationFilter.addEventListener("change", function () {
    currentPage = 1;
    fetchInternships(1);
});

clearBtn.addEventListener("click", clearFilters);
resetBtn.addEventListener("click", clearFilters);

retryBtn.addEventListener("click", function () {
    fetchInternships(currentPage);
    loadInternshipDropdownOptions();
});

prevPageBtn.addEventListener("click", function () {
    if (currentPage > 1) {
        fetchInternships(currentPage - 1, true);
    }
});

nextPageBtn.addEventListener("click", function () {
    if (currentPage < totalPages) {
        fetchInternships(currentPage + 1, true);
    }
});

// ======================================
// 10. INITIAL WEBSITE LOAD
// ======================================

fetchInternships(1);
loadInternshipDropdownOptions();
