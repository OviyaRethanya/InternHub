
// ======================================
// 1. INTERNSHIP DATA
// ======================================

const internships = [

    {
        id: 1,
        title: "Frontend Developer Intern",
        company: "Google",
        domain: "Web Development",
        location: "Bangalore",
        duration: "3 Months",
        stipend: "₹15,000/month",
        skills: "HTML, CSS, JavaScript",
        description: "Work on modern web applications and develop responsive user interfaces.",
        icon: "G"
    },

    {
        id: 2,
        title: "Python Developer Intern",
        company: "Infosys",
        domain: "Python",
        location: "Chennai",
        duration: "6 Months",
        stipend: "₹12,000/month",
        skills: "Python, Django, SQL",
        description: "Learn Python programming and develop backend applications.",
        icon: "I"
    },

    {
        id: 3,
        title: "Data Science Intern",
        company: "Microsoft",
        domain: "Data Science",
        location: "Hyderabad",
        duration: "4 Months",
        stipend: "₹20,000/month",
        skills: "Python, ML, Statistics",
        description: "Analyze datasets and explore machine learning techniques.",
        icon: "M"
    },

    {
        id: 4,
        title: "UI/UX Design Intern",
        company: "Adobe",
        domain: "UI/UX Design",
        location: "Remote",
        duration: "3 Months",
        stipend: "₹10,000/month",
        skills: "Figma, Design, Creativity",
        description: "Design user-friendly interfaces and improve user experience.",
        icon: "A"
    },

    {
        id: 5,
        title: "Java Developer Intern",
        company: "TCS",
        domain: "Java",
        location: "Mumbai",
        duration: "6 Months",
        stipend: "₹14,000/month",
        skills: "Java, OOP, MySQL",
        description: "Develop Java applications and work with database systems.",
        icon: "T"
    },

    {
        id: 6,
        title: "Digital Marketing Intern",
        company: "Wipro",
        domain: "Digital Marketing",
        location: "Chennai",
        duration: "2 Months",
        stipend: "₹8,000/month",
        skills: "SEO, Social Media, Content",
        description: "Learn digital marketing strategies and online promotion.",
        icon: "W"
    },

    {
        id: 7,
        title: "Cyber Security Intern",
        company: "IBM",
        domain: "Cyber Security",
        location: "Bangalore",
        duration: "4 Months",
        stipend: "₹18,000/month",
        skills: "Networking, Security, Linux",
        description: "Explore cybersecurity concepts and security practices.",
        icon: "I"
    },

    {
        id: 8,
        title: "React Developer Intern",
        company: "Amazon",
        domain: "Web Development",
        location: "Remote",
        duration: "3 Months",
        stipend: "₹16,000/month",
        skills: "HTML, CSS, React",
        description: "Build interactive web applications using modern frontend tools.",
        icon: "A"
    },

    {
        id: 9,
        title: "Machine Learning Intern",
        company: "Accenture",
        domain: "Data Science",
        location: "Hyderabad",
        duration: "5 Months",
        stipend: "₹17,000/month",
        skills: "Python, ML, Data Analysis",
        description: "Explore machine learning models and practical data applications.",
        icon: "A"
    }

];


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

const emptyState = document.getElementById("emptyState");

const errorState = document.getElementById("errorState");


// ======================================
// 3. DISPLAY INTERNSHIP CARDS
// ======================================

function displayInternships(data) {

    internshipList.innerHTML = "";

    data.forEach(function(internship) {

        const card = document.createElement("article");

        card.className = "internship-card";

        card.innerHTML = `

            <div class="card-top">

                <div class="company-logo">
                    ${internship.icon}
                </div>

                <span class="badge">
                    Internship
                </span>

            </div>

            <h3>${internship.title}</h3>

            <p class="company-name">
                ${internship.company}
            </p>

            <p class="card-description">
                ${internship.description}
            </p>

            <div class="card-details">

                <span class="detail-item">
                    📂 ${internship.domain}
                </span>

                <span class="detail-item">
                    📍 ${internship.location}
                </span>

                <span class="detail-item">
                    ⏳ ${internship.duration}
                </span>

                <span class="detail-item">
                    💻 ${internship.skills}
                </span>

            </div>

            <div class="card-bottom">

                <span class="stipend">
                    ${internship.stipend}
                </span>

                <button
                    type="button"
                    class="apply-btn"
                    data-id="${internship.id}"
                    aria-label="View application information for ${internship.title}"
                >
                    Apply Now →
                </button>

            </div>

        `;

        internshipList.appendChild(card);

    });

}


// ======================================
// 4. SEARCH AND FILTER FUNCTION
// ======================================

function filterInternships() {

    try {

        const searchValue =
            searchInput.value.toLowerCase().trim();

        const selectedDomain =
            domainFilter.value;

        const selectedLocation =
            locationFilter.value;


        const filteredData = internships.filter(function(internship) {

            const searchableText = [

                internship.title,
                internship.company,
                internship.domain,
                internship.location,
                internship.skills

            ].join(" ").toLowerCase();

            const matchesSearch =
                searchableText.includes(searchValue);

            const matchesDomain =
                selectedDomain === "all" ||
                internship.domain === selectedDomain;

            const matchesLocation =
                selectedLocation === "all" ||
                internship.location === selectedLocation;

            return (
                matchesSearch &&
                matchesDomain &&
                matchesLocation
            );

        });


        // Update result count

        resultCount.textContent =
            `${filteredData.length} internship(s) found`;


        // Hide error message

        errorState.hidden = true;


        // Check empty results

        if (filteredData.length === 0) {

            internshipList.innerHTML = "";

            emptyState.hidden = false;

        }

        else {

            emptyState.hidden = true;

            displayInternships(filteredData);

        }

    }

    catch(error) {

        console.error("Error:", error);

        showError();

    }

}


// ======================================
// 5. ERROR HANDLING
// ======================================

function showError() {

    internshipList.innerHTML = "";

    emptyState.hidden = true;

    errorState.hidden = false;

    resultCount.textContent =
        "Unable to load internships";

}


// ======================================
// 6. CLEAR FILTERS
// ======================================

function clearFilters() {

    searchInput.value = "";

    domainFilter.value = "all";

    locationFilter.value = "all";

    filterInternships();

}


// ======================================
// 7. APPLY BUTTON
// ======================================

internshipList.addEventListener("click", function(event) {

    const button = event.target.closest(".apply-btn");

    if (!button) return;

    const internshipId = Number(button.dataset.id);

    const selectedInternship = internships.find(
        internship => internship.id === internshipId
    );

    if (selectedInternship) {

        alert(
            "You selected: " +
            selectedInternship.title +
            "\nCompany: " +
            selectedInternship.company +
            "\n\nThis is a demo project. Connect a real application page to accept applications."
        );

    }

});


// ======================================
// 8. EVENT LISTENERS
// ======================================

// Search while typing

searchInput.addEventListener(
    "input",
    filterInternships
);


// Filter by domain

domainFilter.addEventListener(
    "change",
    filterInternships
);


// Filter by location

locationFilter.addEventListener(
    "change",
    filterInternships
);


// Clear button

clearBtn.addEventListener(
    "click",
    clearFilters
);


// Reset button

resetBtn.addEventListener(
    "click",
    clearFilters
);


// Retry button

retryBtn.addEventListener(
    "click",
    filterInternships
);


// ======================================
// 9. INITIAL WEBSITE LOAD
// ======================================

filterInternships();

// ======================================
// 1. INTERNSHIP DATA
// ======================================

const internships = [

    {
        id: 1,
        title: "Frontend Developer Intern",
        company: "Google",
        domain: "Web Development",
        location: "Bangalore",
        duration: "3 Months",
        stipend: "₹15,000/month",
        skills: "HTML, CSS, JavaScript",
        description: "Work on modern web applications and develop responsive user interfaces.",
        icon: "G"
    },

    {
        id: 2,
        title: "Python Developer Intern",
        company: "Infosys",
        domain: "Python",
        location: "Chennai",
        duration: "6 Months",
        stipend: "₹12,000/month",
        skills: "Python, Django, SQL",
        description: "Learn Python programming and develop backend applications.",
        icon: "I"
    },

    {
        id: 3,
        title: "Data Science Intern",
        company: "Microsoft",
        domain: "Data Science",
        location: "Hyderabad",
        duration: "4 Months",
        stipend: "₹20,000/month",
        skills: "Python, ML, Statistics",
        description: "Analyze datasets and explore machine learning techniques.",
        icon: "M"
    },

    {
        id: 4,
        title: "UI/UX Design Intern",
        company: "Adobe",
        domain: "UI/UX Design",
        location: "Remote",
        duration: "3 Months",
        stipend: "₹10,000/month",
        skills: "Figma, Design, Creativity",
        description: "Design user-friendly interfaces and improve user experience.",
        icon: "A"
    },

    {
        id: 5,
        title: "Java Developer Intern",
        company: "TCS",
        domain: "Java",
        location: "Mumbai",
        duration: "6 Months",
        stipend: "₹14,000/month",
        skills: "Java, OOP, MySQL",
        description: "Develop Java applications and work with database systems.",
        icon: "T"
    },

    {
        id: 6,
        title: "Digital Marketing Intern",
        company: "Wipro",
        domain: "Digital Marketing",
        location: "Chennai",
        duration: "2 Months",
        stipend: "₹8,000/month",
        skills: "SEO, Social Media, Content",
        description: "Learn digital marketing strategies and online promotion.",
        icon: "W"
    },

    {
        id: 7,
        title: "Cyber Security Intern",
        company: "IBM",
        domain: "Cyber Security",
        location: "Bangalore",
        duration: "4 Months",
        stipend: "₹18,000/month",
        skills: "Networking, Security, Linux",
        description: "Explore cybersecurity concepts and security practices.",
        icon: "I"
    },

    {
        id: 8,
        title: "React Developer Intern",
        company: "Amazon",
        domain: "Web Development",
        location: "Remote",
        duration: "3 Months",
        stipend: "₹16,000/month",
        skills: "HTML, CSS, React",
        description: "Build interactive web applications using modern frontend tools.",
        icon: "A"
    },

    {
        id: 9,
        title: "Machine Learning Intern",
        company: "Accenture",
        domain: "Data Science",
        location: "Hyderabad",
        duration: "5 Months",
        stipend: "₹17,000/month",
        skills: "Python, ML, Data Analysis",
        description: "Explore machine learning models and practical data applications.",
        icon: "A"
    }

];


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

const emptyState = document.getElementById("emptyState");

const errorState = document.getElementById("errorState");


// ======================================
// 3. DISPLAY INTERNSHIP CARDS
// ======================================

function displayInternships(data) {

    internshipList.innerHTML = "";

    data.forEach(function(internship) {

        const card = document.createElement("article");

        card.className = "internship-card";

        card.innerHTML = `

            <div class="card-top">

                <div class="company-logo">
                    ${internship.icon}
                </div>

                <span class="badge">
                    Internship
                </span>

            </div>

            <h3>${internship.title}</h3>

            <p class="company-name">
                ${internship.company}
            </p>

            <p class="card-description">
                ${internship.description}
            </p>

            <div class="card-details">

                <span class="detail-item">
                    📂 ${internship.domain}
                </span>

                <span class="detail-item">
                    📍 ${internship.location}
                </span>

                <span class="detail-item">
                    ⏳ ${internship.duration}
                </span>

                <span class="detail-item">
                    💻 ${internship.skills}
                </span>

            </div>

            <div class="card-bottom">

                <span class="stipend">
                    ${internship.stipend}
                </span>

                <button
                    type="button"
                    class="apply-btn"
                    data-id="${internship.id}"
                    aria-label="View application information for ${internship.title}"
                >
                    Apply Now →
                </button>

            </div>

        `;

        internshipList.appendChild(card);

    });

}


// ======================================
// 4. SEARCH AND FILTER FUNCTION
// ======================================

function filterInternships() {

    try {

        const searchValue =
            searchInput.value.toLowerCase().trim();

        const selectedDomain =
            domainFilter.value;

        const selectedLocation =
            locationFilter.value;


        const filteredData = internships.filter(function(internship) {

            const searchableText = [

                internship.title,
                internship.company,
                internship.domain,
                internship.location,
                internship.skills

            ].join(" ").toLowerCase();

            const matchesSearch =
                searchableText.includes(searchValue);

            const matchesDomain =
                selectedDomain === "all" ||
                internship.domain === selectedDomain;

            const matchesLocation =
                selectedLocation === "all" ||
                internship.location === selectedLocation;

            return (
                matchesSearch &&
                matchesDomain &&
                matchesLocation
            );

        });


        // Update result count

        resultCount.textContent =
            `${filteredData.length} internship(s) found`;


        // Hide error message

        errorState.hidden = true;


        // Check empty results

        if (filteredData.length === 0) {

            internshipList.innerHTML = "";

            emptyState.hidden = false;

        }

        else {

            emptyState.hidden = true;

            displayInternships(filteredData);

        }

    }

    catch(error) {

        console.error("Error:", error);

        showError();

    }

}


// ======================================
// 5. ERROR HANDLING
// ======================================

function showError() {

    internshipList.innerHTML = "";

    emptyState.hidden = true;

    errorState.hidden = false;

    resultCount.textContent =
        "Unable to load internships";

}


// ======================================
// 6. CLEAR FILTERS
// ======================================

function clearFilters() {

    searchInput.value = "";

    domainFilter.value = "all";

    locationFilter.value = "all";

    filterInternships();

}


// ======================================
// 7. APPLY BUTTON
// ======================================

internshipList.addEventListener("click", function(event) {

    const button = event.target.closest(".apply-btn");

    if (!button) return;

    const internshipId = Number(button.dataset.id);

    const selectedInternship = internships.find(
        internship => internship.id === internshipId
    );

    if (selectedInternship) {

        alert(
            "You selected: " +
            selectedInternship.title +
            "\nCompany: " +
            selectedInternship.company +
            "\n\nThis is a demo project. Connect a real application page to accept applications."
        );

    }

});


// ======================================
// 8. EVENT LISTENERS
// ======================================

// Search while typing

searchInput.addEventListener(
    "input",
    filterInternships
);


// Filter by domain

domainFilter.addEventListener(
    "change",
    filterInternships
);


// Filter by location

locationFilter.addEventListener(
    "change",
    filterInternships
);


// Clear button

clearBtn.addEventListener(
    "click",
    clearFilters
);


// Reset button

resetBtn.addEventListener(
    "click",
    clearFilters
);


// Retry button

retryBtn.addEventListener(
    "click",
    filterInternships
);


// ======================================
// 9. INITIAL WEBSITE LOAD
// ======================================

filterInternships();