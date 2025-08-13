//Gig Services JS
// Ensure the JS file is loaded
console.log("GigsServices.js loaded");

const gigForm = document.getElementById("gig-form");
const gigImageInput = document.getElementById("gigImage");
const imagePreview = document.getElementById("imagePreview");
const postGigButton = document.getElementById("postGigButton");
const gigFormContainer = document.getElementById("gigFormContainer");
const gigListContainer = document.getElementById("gig-list");
const blurOverlay = document.createElement("div");
blurOverlay.classList.add("blur-overlay");
document.body.appendChild(blurOverlay);

// Show form and apply blur overlay
postGigButton.addEventListener("click", function () {
    gigFormContainer.style.display = "block";
    blurOverlay.style.display = "block";
});

// Hide form when clicking outside of it
blurOverlay.addEventListener("click", function () {
    gigFormContainer.style.display = "none";
    blurOverlay.style.display = "none";
});

// Preview the gig/service image before submitting
gigImageInput.addEventListener("change", function () {
    const file = this.files[0];
    if (file) {
        if (!file.type.startsWith("image/")) {
            alert("❌ Please upload a valid image file.");
            gigImageInput.value = ""; // Reset input
            return;
        }
        if (file.size > 2 * 1024 * 1024) { // 2MB limit
            alert("❌ Image file size should be less than 2MB.");
            gigImageInput.value = "";
            return;
        }

        const reader = new FileReader();
        reader.onload = function (e) {
            imagePreview.style.display = "block";
            imagePreview.src = e.target.result;
        };
        reader.readAsDataURL(file);
    } else {
        imagePreview.style.display = "none";
        imagePreview.src = "#";
    }
});

// Handle form submission
gigForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    console.log("Form submit event triggered");

    // Basic form validation
    const requiredFields = ["title", "provider", "gigCategory", "description", "postedBy"];
    let isValid = true;
    requiredFields.forEach(field => {
        const input = document.getElementById(field);
        if (!input.value.trim()) {
            alert(`❌ ${field} is required.`);
            isValid = false;
        }
    });

    if (!isValid) return;

    // Use FormData to handle file upload along with other form fields
    const formData = new FormData(gigForm);

    try {
        const response = await fetch("http://localhost:5001/api/post-gig", {
            method: "POST",
            body: formData,
        });

        console.log("Fetch response:", response);

        if (!response.ok) {
            const errorData = await response.json();
            alert("❌ Error: " + (errorData.error || "Failed to post gig."));
            console.error("Server error response:", errorData);
            return;
        }

        const result = await response.json();
        console.log("Response JSON:", result);

        // Display the new gig in the UI
        addGigToPage(result.gig);

        alert("✅ Gig/Service Posted Successfully!");
        
        // Hide form after submission
        gigFormContainer.style.display = "none";
        blurOverlay.style.display = "none";

        // Reset form and preview
        gigForm.reset();
        imagePreview.style.display = "none";
        imagePreview.src = "#";
    } catch (error) {
        console.error("❌ Failed to post gig:", error);
        alert("❌ Failed to post gig. Please check your internet connection or try again.");
    }
});

// Function to add a new gig to the page dynamically
function addGigToPage(gig) {
    const gigElement = document.createElement("div");
    gigElement.classList.add("gig-item");

    gigElement.innerHTML = `
        <h3>${gig.title}</h3>
        <p><strong>Provider:</strong> ${gig.provider}</p>
        <p><strong>Category:</strong> ${gig.gigCategory}</p>
        <p><strong>Description:</strong> ${gig.description}</p>
        <p><strong>Contact:</strong> ${gig.postedBy}</p>
        ${gig.gigImage ? `<img src="${gig.gigImage}" alt="Gig Image" class="gig-image">` : ""}
    `;

    gigListContainer.prepend(gigElement); // Add the gig at the top
}

// Fetch and display existing gigs on page load
async function loadGigs() {
    try {
        const response = await fetch("http://localhost:5001/api/gigs");
        if (!response.ok) throw new Error("Failed to fetch gigs");

        const gigs = await response.json();
        gigs.forEach(addGigToPage);
    } catch (error) {
        console.error("❌ Error loading gigs:", error);
    }
}

// Load gigs when the page is opened
loadGigs();
