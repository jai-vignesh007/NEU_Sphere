// StudentEventPortal.js
console.log("EventPortal.js loaded");

document.addEventListener("DOMContentLoaded", function () {
  fetchEvents();
});

const backendUrl = "http://localhost:5001";
// Redirect to home when the Home button is clicked
document.getElementById("goHomeButton").addEventListener("click", function () {
  window.location.href = "UserDashboard1.html"; // or your actual homepage file path
});


// Function to fetch and render events
function fetchEvents() {
  $.ajax({
    url: backendUrl + "/api/event",
    type: "GET",
    success: function (events) {
      console.log("Events received:", events);
      const eventList = $("#eventList");
      eventList.empty();
      events.forEach((event) => {
        const card = `
          <div class="col-md-4">
            <div class="card" data-id="${event._id}">
              <img src="${event.posterImageUrl}" class="card-img-top" alt="${event.eventName}">
              <div class="card-body">
                <h5 class="card-title">${event.eventName}</h5>
                <p class="card-text">
                  <strong>Date:</strong> ${event.date}<br>
                  <strong>Time:</strong> ${event.time}<br>
                  <strong>Venue:</strong> ${event.venue}<br>
                  <strong>Category:</strong> ${event.category || "N/A"}
                </p>
              </div>
            </div>
          </div>
        `;
        eventList.append(card);
      });
      
      // When a card is clicked, show details modal
      $(".card").click(function () {
        const eventId = $(this).data("id");
        viewEventDetails(eventId);
      });
    },
    error: function (err) {
      console.error("Error fetching events:", err);
    },
  });
}

// Function to view full event details in a modal
function viewEventDetails(eventId) {
  $.ajax({
    url: backendUrl + "/api/event",
    type: "GET",
    success: function (events) {
      const event = events.find((e) => e._id === eventId);
      if (event) {
        // Build details HTML
        const detailsHtml = `
          <p><strong>Event Name:</strong> ${event.eventName}</p>
          <p><strong>Date:</strong> ${event.date}</p>
          <p><strong>Time:</strong> ${event.time}</p>
          <p><strong>Duration:</strong> ${event.duration || "N/A"}</p>
          <p><strong>Venue:</strong> ${event.venue}</p>
          <p><strong>Entry Fee:</strong> ${event.entryFee || "N/A"}</p>
          <p><strong>Description:</strong> ${event.description}</p>
          <p><strong>Category:</strong> ${event.category || "N/A"}</p>
          <p><strong>Max Participants:</strong> ${event.maxParticipants || "N/A"}</p>
          <p><strong>Registration Deadline:</strong> ${event.registrationDeadline || "N/A"}</p>
          <p><strong>Organizer Name:</strong> ${event.organizer?.name || "N/A"}</p>
          <p><strong>Organizer Email:</strong> ${event.organizer?.email || "N/A"}</p>
          <p><strong>Organizer Phone:</strong> ${event.organizer?.phone || "N/A"}</p>
          <p><strong>Tags:</strong> ${event.tags ? event.tags.join(", ") : "N/A"}</p>
          <p><strong>Status:</strong> ${event.status}</p>
          <img src="${event.posterImageUrl}" alt="${event.eventName}" style="max-width:100%; margin-top:10px;">
        `;
        $("#eventDetailsModalLabel").text(event.eventName);
        $("#eventDetailsBody").html(detailsHtml);
        // Set hidden field for registration
        $("#regEventId").val(event._id);
        $("#eventDetailsModal").modal("show");
      }
    },
    error: function (err) {
      console.error("Error fetching event details:", err);
    },
  });
}

// Handle registration form submission
$("#registrationForm").on("submit", async function (e) {
  e.preventDefault();
  console.log("Registration form submitted");

  // Disable the submit button and show a spinner
  const $submitBtn = $("#registrationForm button[type='submit']");
  $submitBtn.prop("disabled", true).html(
    `<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Registering...`
  );

  const formData = new FormData(this);
  const eventId = $("#regEventId").val();
  const endpoint = `${backendUrl}/api/eventRegistration/${eventId}/register`;

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      body: formData,
    });
    const result = await response.json();
    if (response.ok) {
      // Optionally, display a temporary success message
      $("#registrationMessage").html(`<div class="alert alert-success">${result.message}</div>`);
      
      // After 2 seconds, hide the modal and reset the form
      setTimeout(() => {
        $("#registrationModal").modal("hide");
        $("#registrationMessage").html("");
        $submitBtn.prop("disabled", false).html("Submit Registration");
        $("#registrationForm")[0].reset();
      }, 2000);
    } else {
      $("#registrationMessage").html(`<div class="alert alert-danger">${result.error || "Registration failed"}</div>`);
      $submitBtn.prop("disabled", false).html("Submit Registration");
    }
  } catch (error) {
    console.error("Registration error:", error);
    $("#registrationMessage").html(`<div class="alert alert-danger">Registration failed. Check console for details.</div>`);
    $submitBtn.prop("disabled", false).html("Submit Registration");
  }
});



// When "Register" button is clicked in the details modal, open the registration modal
$("#openRegistrationBtn").click(function () {
  $("#eventDetailsModal").modal("hide");
  $("#registrationModal").modal("show");
});
