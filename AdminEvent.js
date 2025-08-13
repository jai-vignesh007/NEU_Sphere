// AdminEvent.js
$(document).ready(function () {

  fetchEvent();
  // Bind the cancel button click event
  $("#cancelBtn").click(function () {
    console.log("Cancel button clicked");
    resetForm();
  });
  
});
console.log("AdminEvent.js loaded");

const eventForm = document.getElementById("event-form");
const posterInput = document.getElementById("poster");
const posterPreview = document.getElementById("posterPreview");
const posterPlaceholder = document.getElementById("posterPlaceholder");

// Preview the poster image when a file is selected
posterInput.addEventListener("change", function () {
  const file = this.files[0];
  console.log("File input changed:", file);
  if (file) {
    const reader = new FileReader();
    reader.onload = function (e) {
      posterPreview.style.display = "block";
      posterPreview.src = e.target.result;
      posterPlaceholder.style.display = "none";
      console.log("Poster preview set");
    };
    reader.readAsDataURL(file);
  } else {
    posterPreview.style.display = "none";
    posterPreview.src = "#";
    posterPlaceholder.style.display = "block";
  }
});

// Handle form submission for creating/updating an event
eventForm.addEventListener("submit", async function (e) {
  e.preventDefault();
  console.log("Form submit event triggered");

  // Use FormData to handle file upload and other fields
  const formData = new FormData(eventForm);

  // Log FormData entries for debugging
  for (let [key, value] of formData.entries()) {
    console.log(`${key}:`, value);
  }

  const eventId = document.getElementById("eventId").value;
  let endpoint = "http://localhost:5001/api/event";
  let method = "POST";

  if (eventId) {
    // Update event
    endpoint += "/" + eventId;
    method = "PUT";
  }

  try {
    const response = await fetch(endpoint, {
      method: method,
      body: formData,
      // Do not manually set Content-Type; the browser will handle it
    });
    
    console.log("Fetch response:", response);
    const contentType = response.headers.get("content-type");
    
    if (contentType && contentType.includes("application/json")) {
      const result = await response.json();
      console.log("Response JSON:", result);
      
      if (response.ok) {
        alert("✅ Event Posted Successfully!");
        eventForm.reset();
        posterPreview.style.display = "none";
        posterPreview.src = "#";
        posterPlaceholder.style.display = "block";
        fetchEvent();
      } else {
        alert("❌ Error: " + (result.error || "Failed to post event."));
        console.error("Server error response:", result);
      }
    } else {
      const text = await response.text();
      console.error("Unexpected response type:", text);
      alert("❌ Failed to post event: Unexpected server response.");
    }
  } catch (error) {
    console.error("❌ Failed to post event:", error);
    alert("❌ Failed to post event. Check console for details.");
  }
});

// Function to fetch and render event list
function fetchEvent() {
  console.log("Fetching events...");
  $.ajax({
    url: "http://localhost:5001/api/event",
    type: "GET",
    success: function (events) {
      console.log("Events received:", events);
      const eventList = $("#eventList");
      eventList.empty();
      events.forEach((event) => {
        console.log("Processing event:", event);
        const card = `
          <div class="col-md-4">
            <div class="card">
              <img src="${event.posterImageUrl}" class="card-img-top" alt="${event.eventName}">
              <div class="card-body">
                <h5 class="card-title">${event.eventName}</h5>
                <p class="card-text">
                  <strong>Date:</strong> ${event.date}<br>
                  <strong>Time:</strong> ${event.time}<br>
                  <strong>Venue:</strong> ${event.venue}
                </p>
                <button class="btn btn-warning edit-btn" data-id="${event._id}">Edit</button>
                <button class="btn btn-danger delete-btn" data-id="${event._id}">Delete</button>
              </div>
            </div>
          </div>
        `;
        eventList.append(card);
      });

      // Attach event handlers for edit and delete buttons
      $(".edit-btn").click(function () {
        const eventId = $(this).data("id");
        editEvent(eventId);
      });
      $(".delete-btn").click(function () {
        const eventId = $(this).data("id");
        deleteEvent(eventId);
      });
    },
    error: function (err) {
      console.error("Error fetching event:", err);
    },
  });
}


// Populate form with event data for editing
function editEvent(eventId) {
  $.ajax({
    url: "http://localhost:5001/api/event",
    type: "GET",
    success: function (events) {
      const event = events.find((e) => e._id === eventId);
      if (event) {
        $("#eventId").val(event._id);
        $("#eventName").val(event.eventName);
        $("#date").val(event.date);
        $("#time").val(event.time);
        $("#duration").val(event.duration);
        $("#venue").val(event.venue);
        $("#entryFee").val(event.entryFee);
        $("#description").val(event.description);
        $("#category").val(event.category);
        $("#maxParticipants").val(event.maxParticipants);
        $("#registrationDeadline").val(event.registrationDeadline);
        $("#organizerName").val(event.organizer ? event.organizer.name : "");
        $("#organizerEmail").val(event.organizer ? event.organizer.email : "");
        $("#organizerPhone").val(event.organizer ? event.organizer.phone : "");
        $("#tags").val(event.tags ? event.tags.join(", ") : "");
        $("#status").val(event.status);
        if (event.posterImageUrl) {
          $("#posterPreview").attr("src", event.posterImageUrl).show();
          $("#posterPlaceholder").hide();
        }
        $("#formTitle").text("Edit Event");
        $("#submitBtn").text("Update Event");
        $("#cancelBtn").show();
        // Scroll to the form for editing
        document.getElementById("event-form").scrollIntoView({ behavior: "smooth" });
      }
    },
    error: function (err) {
      console.error("Error fetching event for edit:", err);
    },
  });
}

// Delete an event
function deleteEvent(eventId) {
  if (confirm("Are you sure you want to delete this event?")) {
    $.ajax({
      url: "http://localhost:5001/api/event/" + eventId,
      type: "DELETE",
      success: function (response) {
        alert(response.message);
        fetchEvent();
      },
      error: function (err) {
        alert("Error deleting event.");
      },
    });
  }
}

// Reset the form to its initial (create) state
function resetForm() {
  $("#event-form")[0].reset();
  $("#eventId").val('');
  $("#formTitle").text("Create New Event");
  $("#submitBtn").text("Post Event");
  $("#cancelBtn").hide();
  $("#posterPreview").hide();
  $("#posterPlaceholder").show();
  $("#formMessage").html('');
}