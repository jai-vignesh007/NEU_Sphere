const jobContainer = document.getElementById("job-listings");
let allJobs = []; // Global variable to store fetched jobs

// Helper function to render jobs into the DOM
function renderJobs(jobs) {
    jobContainer.innerHTML = ""; // Clear previous jobs

    if (jobs.length === 0) {
        jobContainer.innerHTML = "<p>No jobs available.</p>";
        document.getElementById("job-count").textContent = 0;
        return;
    }

    jobs.forEach(job => {
        const jobCard = document.createElement("div");
        jobCard.classList.add("job-card");
        jobCard.innerHTML = `
            <div class="job-logo">
                <img src="${job.companyLogo ? 'http://localhost:5001/' + job.companyLogo : 'https://via.placeholder.com/60'}" alt="${job.company} Logo" />
            </div>
            <h4>${job.title}</h4>
            <p class="company">${job.company} - ${job.location}</p>
            <p class="salary">${job.salary ? job.salary : "Not Specified"}</p>
            <p>${job.description}</p>
            <button onclick="applyJob('${job._id}')">Apply</button>
        `;
        jobContainer.appendChild(jobCard);
    });

    document.getElementById("job-count").textContent = jobs.length;
}

// Applies the current filter settings to allJobs and renders them
function applyFilters() {
    let filteredJobs = allJobs.slice(); // Copy the array

    // Get the filter elements
    // Since the HTML doesn't include IDs, we separate the checkboxes by order:
    const allCheckboxes = Array.from(document.querySelectorAll(".filters label input[type='checkbox']"));
    // First 4 checkboxes: Employment Type
    const employmentCheckboxes = allCheckboxes.slice(0, 4);
    // Next 5 checkboxes: Seniority Level
    const seniorityCheckboxes = allCheckboxes.slice(4);

    // Get selected Employment Types (e.g., "Full Time Jobs", "Part Time Jobs", etc.)
    const selectedEmployment = employmentCheckboxes
        .filter(cb => cb.checked)
        .map(cb => cb.parentElement.textContent.trim());

    // Get selected Seniority Levels (e.g., "Student Level", "Entry Level", etc.)
    const selectedSeniority = seniorityCheckboxes
        .filter(cb => cb.checked)
        .map(cb => cb.parentElement.textContent.trim());

    // Filter by Employment Type if the job has that property, otherwise skip filtering.
    if (selectedEmployment.length > 0) {
        filteredJobs = filteredJobs.filter(job => {
            // Assume job.employmentType exists if provided by backend
            return job.employmentType ? selectedEmployment.includes(job.employmentType) : true;
        });
    }

    // Filter by Seniority Level if the job has that property, otherwise skip filtering.
    if (selectedSeniority.length > 0) {
        filteredJobs = filteredJobs.filter(job => {
            // Assume job.seniority exists if provided by backend
            return job.seniority ? selectedSeniority.includes(job.seniority) : true;
        });
    }

    // Filter by Salary Range
    // The range slider's value is the maximum allowed salary.
    let salaryCap = Number(document.getElementById("salaryRange").value);
    filteredJobs = filteredJobs.filter(job => {
        if (job.salary) {
            // Convert salary string to a number (assuming salary is stored as a numeric string or contains numeric parts)
            let numericSalary = parseInt(job.salary.replace(/\D/g, ""));
            return numericSalary <= salaryCap;
        }
        // If salary not specified, allow the job through the filter.
        return true;
    });

    // Render the filtered jobs
    renderJobs(filteredJobs);
}

// Fetches jobs from the API and stores them in allJobs, then applies filtering
async function fetchJobs() {
    try {
        const response = await fetch("http://localhost:5001/api/jobs");
        const jobs = await response.json();
        allJobs = jobs; // Save the jobs for filtering

        // Apply current filters (or defaults) when new jobs are fetched
        applyFilters();
    } catch (error) {
        console.error("❌ Error fetching jobs:", error);
        jobContainer.innerHTML = "<p>Failed to load jobs.</p>";
    }
}

// --- Set up filter event listeners ---

// Add change event listeners on all checkboxes to re-apply filters on change
document.querySelectorAll(".filters label input[type='checkbox']").forEach(cb => {
    cb.addEventListener("change", applyFilters);
});

// Update the max salary display and re-apply filters when the slider changes
const salaryRange = document.getElementById("salaryRange");
salaryRange.addEventListener("input", (e) => {
    document.getElementById("maxSalary").textContent = e.target.value;
    applyFilters();
});

// "Apply" button - when clicked, apply filters explicitly (redundant if you use auto-update, but provided per UI)
document.querySelector(".apply-filter").addEventListener("click", applyFilters);

// "Reset" button - reset UI controls to their default states and re-apply filters
document.querySelector(".reset-filter").addEventListener("click", () => {
    // Reset Employment Type checkboxes to defaults:
    //   Full Time Jobs: unchecked, Part Time Jobs: checked, Remote Jobs: checked, Training Jobs: unchecked
    const allCheckboxes = Array.from(document.querySelectorAll(".filters label input[type='checkbox']"));
    const employmentCheckboxes = allCheckboxes.slice(0, 4);
    employmentCheckboxes[0].checked = false;
    employmentCheckboxes[1].checked = true;
    employmentCheckboxes[2].checked = true;
    employmentCheckboxes[3].checked = false;

    // Reset Seniority checkboxes:
    //   Student Level checked, all others unchecked
    const seniorityCheckboxes = allCheckboxes.slice(4);
    seniorityCheckboxes.forEach((cb, index) => {
        cb.checked = (index === 0); // Only the first (Student Level) is checked
    });

    // Reset Salary Range slider back to max value
    salaryRange.value = salaryRange.max;
    document.getElementById("maxSalary").textContent = salaryRange.max;

    // Re-apply filters (which, with default values, will use the global allJobs array)
    applyFilters();
});

// --- Regular job fetching ---

// Fetch Jobs Every 5 Seconds for Real-Time Updates
setInterval(fetchJobs, 5000);

// Run fetchJobs() when the page loads
document.addEventListener("DOMContentLoaded", fetchJobs);

// Function to process a job application (unchanged)
function applyJob(jobId) {
    alert(`You have applied for Job ID: ${jobId}`);
}
