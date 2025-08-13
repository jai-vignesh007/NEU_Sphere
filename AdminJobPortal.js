// Ensure the JS file is loaded
console.log("AdminJobPortal.js loaded");

const jobForm = document.getElementById("job-form");
const companyLogoInput = document.getElementById("companyLogo");
const logoPreview = document.getElementById("logoPreview");

// Preview the company logo before submitting
companyLogoInput.addEventListener("change", function () {
  const file = this.files[0];
  console.log("File input changed:", file);
  if (file) {
    const reader = new FileReader();
    reader.onload = function (e) {
      logoPreview.style.display = "block";
      logoPreview.src = e.target.result;
      console.log("Logo preview set");
    };
    reader.readAsDataURL(file);
  } else {
    logoPreview.style.display = "none";
    logoPreview.src = "#";
  }
});

// Handle form submission
jobForm.addEventListener("submit", async function (e) {
  e.preventDefault();
  console.log("Form submit event triggered");

  // Use FormData to handle file upload along with other form fields
  const formData = new FormData(jobForm);

  // Log FormData entries for debugging
  for (let [key, value] of formData.entries()) {
    console.log(`${key}:`, value);
  }

  try {
    const response = await fetch("http://localhost:5001/api/post-job", {
      method: "POST",
      body: formData,
      // Do not set Content-Type header manually; it will be set automatically
    });
    
    console.log("Fetch response:", response);
    const contentType = response.headers.get("content-type");
    
    if (contentType && contentType.includes("application/json")) {
      const result = await response.json();
      console.log("Response JSON:", result);
      
      if (response.ok) {
        alert("✅ Job Posted Successfully!");
        jobForm.reset();
        logoPreview.style.display = "none";
        logoPreview.src = "#";
      } else {
        alert("❌ Error: " + (result.error || "Failed to post job."));
        console.error("Server error response:", result);
      }
    } else {
      const text = await response.text();
      console.error("Unexpected response type:", text);
      alert("❌ Failed to post job: Unexpected server response.");
    }
  } catch (error) {
    console.error("❌ Failed to post job:", error);
    alert("❌ Failed to post job. Check console for details.");
  }
});
