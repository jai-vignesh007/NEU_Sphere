// Simulated logged in user
const currentUser = { id: "user123", email: "user@example.com", name: "Deepak Zedler" };

document.addEventListener("DOMContentLoaded", () => {
  // Element selectors
  const clubList = document.getElementById("club-list");
  const categoryFilter = document.getElementById("category-filter");
  const createNewClubButton = document.getElementById("createNewClubButton");
  const updateClubButton = document.getElementById("updateClubButton");
  const newClubOverlay = document.getElementById("newClubOverlay");
  const closeNewClubOverlay = document.getElementById("closeNewClubOverlay");
  const newClubForm = document.getElementById("newClubForm");
  const updateClubOverlay = document.getElementById("updateClubOverlay");
  const closeUpdateClubOverlay = document.getElementById("closeUpdateClubOverlay");
  const updateClubForm = document.getElementById("updateClubForm");
  const updateClubSubmit = document.getElementById("updateClubSubmit");
  const deleteClubBtn = document.getElementById("deleteClubBtn");

  let clubs = [];
  let currentUserClub = null; // Club administered by the current user
  let userJoinedClubs = [];

  // Pagination globals: set clubsPerPage to 6 if you want six clubs per page.
  let currentPage = 1;
  const clubsPerPage = 8;

  async function fetchUserClubs() {
    try {
      const response = await fetch(`http://localhost:5001/api/user_clubs?user_id=${currentUser.id}`);
      const data = await response.json();
      userJoinedClubs = data && data.clubs ? data.clubs : [];
    } catch (error) {
      console.error("Error fetching joined clubs:", error);
    }
  }

  async function fetchClubs() {
    try {
      const response = await fetch("http://localhost:5001/api/clubs");
      clubs = await response.json();
      currentUserClub = clubs.find(club => club.admin === currentUser.id);
      console.log("Fetched clubs:", clubs);
    } catch (error) {
      console.error("Error fetching clubs:", error);
    }
  }

  // Utility: Remove duplicate clubs based on their name.
  function deduplicateClubs(clubsArray) {
    return clubsArray.filter((club, index, self) =>
      index === self.findIndex(c => c.name === club.name)
    );
  }

  // Render clubs for current page with pagination controls.
  function displayClubs(filteredClubs) {
    clubList.innerHTML = "";

    // First sort clubs by a stable property (converting _id to string ensures consistency)
    const sortedClubs = [...filteredClubs].sort((a, b) =>
      a._id.toString().localeCompare(b._id.toString())
    );
    
    // Remove duplicates (by name) from the sorted list.
    const uniqueClubs = deduplicateClubs(sortedClubs);

    // Log for debugging slice boundaries.
    const startIndex = (currentPage - 1) * clubsPerPage;
    const endIndex = startIndex + clubsPerPage;
    console.log(
      "currentPage:", currentPage,
      "clubsPerPage:", clubsPerPage,
      "total unique clubs:", uniqueClubs.length,
      "slice indices:", startIndex, "to", endIndex
    );

    const paginatedClubs = uniqueClubs.slice(startIndex, endIndex);

    if (paginatedClubs.length === 0) {
      clubList.innerHTML = "<p>No clubs found.</p>";
      renderPaginationControls(uniqueClubs);
      return;
    }

    paginatedClubs.forEach(club => {
      const isJoined = userJoinedClubs.includes(club._id);
      const joinButtonLabel = isJoined ? "Unjoin" : "Join";

      const clubCard = document.createElement("div");
      clubCard.classList.add("card");

      clubCard.innerHTML = `
        <div class="card-img">
          <img src="${club.image_url || 'https://via.placeholder.com/300x200'}" alt="${club.name}">
        </div>
        <div class="card-content">
          <h3>${club.name}</h3>
          <p>${club.description}</p>
          <p><strong>Category:</strong> ${club.category}</p>
          <div class="card-buttons">
            <button class="join-club-button" data-club-id="${club._id}">${joinButtonLabel}</button>
            <a href="mailto:${club.contact_email}" class="contact-button">Contact</a>
          </div>
        </div>
      `;
      clubList.appendChild(clubCard);
    });

    renderPaginationControls(uniqueClubs);
  }

  // Render pagination controls (Prev, numbered pages, Next).
  function renderPaginationControls(clubsArray) {
    // Look for an existing pagination container, or create one.
    let pagination = document.getElementById("pagination");
    if (!pagination) {
      pagination = document.createElement("div");
      pagination.id = "pagination";
      pagination.style.textAlign = "center";
      pagination.style.marginTop = "20px";
      clubList.parentNode.appendChild(pagination);
    }
    pagination.innerHTML = "";

    const totalClubs = clubsArray.length;
    const totalPages = Math.ceil(totalClubs / clubsPerPage);

    // Prev button.
    const prevButton = document.createElement("button");
    prevButton.textContent = "Prev";
    prevButton.disabled = currentPage === 1;
    prevButton.addEventListener("click", () => {
      if (currentPage > 1) {
        currentPage--;
        displayClubs(clubs);
      }
    });
    pagination.appendChild(prevButton);

    // Numbered page buttons.
    for (let i = 1; i <= totalPages; i++) {
      const pageButton = document.createElement("button");
      pageButton.textContent = i;
      if (currentPage === i) {
        pageButton.disabled = true;
      }
      pageButton.addEventListener("click", () => {
        currentPage = i;
        displayClubs(clubs);
      });
      pagination.appendChild(pageButton);
    }

    // Next button.
    const nextButton = document.createElement("button");
    nextButton.textContent = "Next";
    nextButton.disabled = currentPage === totalPages;
    nextButton.addEventListener("click", () => {
      if (currentPage < totalPages) {
        currentPage++;
        displayClubs(clubs);
      }
    });
    pagination.appendChild(nextButton);
  }

  // Event listener for join/unjoin buttons.
  document.addEventListener("click", async (event) => {
    if (event.target && event.target.classList.contains("join-club-button")) {
      const clubId = event.target.getAttribute("data-club-id");
      if (event.target.textContent === "Join") {
        try {
          const response = await fetch("http://localhost:5001/api/user_clubs/join", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ user_id: currentUser.id, club_id: clubId })
          });
          if (response.ok) {
            event.target.textContent = "Unjoin";
            userJoinedClubs.push(clubId);
          } else {
            console.error("Error joining club:", await response.text());
          }
        } catch (error) {
          console.error("Error joining club:", error);
        }
      } else {
        try {
          const response = await fetch("http://localhost:5001/api/user_clubs/unjoin", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ user_id: currentUser.id, club_id: clubId })
          });
          if (response.ok) {
            event.target.textContent = "Join";
            userJoinedClubs = userJoinedClubs.filter(id => id !== clubId);
          } else {
            console.error("Error unjoining club:", await response.text());
          }
        } catch (error) {
          console.error("Error unjoining club:", error);
        }
      }
    }
  });

  // Populate the category dropdown.
  function populateCategories(clubs) {
    const categories = ["all", ...new Set(clubs.map(club => club.category))];
    categoryFilter.innerHTML = categories
      .map(category => `<option value="${category}">${category}</option>`)
      .join("");
  }

  // Filter clubs when a category is selected.
  categoryFilter.addEventListener("change", () => {
    const selectedCategory = categoryFilter.value;
    currentPage = 1; // Reset to first page when filtering
    if (selectedCategory === "all") {
      displayClubs(clubs);
    } else {
      displayClubs(clubs.filter(club => club.category === selectedCategory));
    }
  });

  // --- New Club Creation ---
  createNewClubButton.addEventListener("click", () => {
    newClubOverlay.classList.remove("hidden");
  });

  closeNewClubOverlay.addEventListener("click", () => {
    newClubOverlay.classList.add("hidden");
  });

  newClubForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const newClubData = {
      name: document.getElementById("clubName").value,
      description: document.getElementById("clubDescription").value,
      image_url: document.getElementById("clubImage").value,
      category: document.getElementById("clubCategory").value,
      contact_email: document.getElementById("clubEmail").value,
      admin: currentUser.id
    };

    try {
      const response = await fetch("http://localhost:5001/api/clubs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newClubData)
      });
      if (response.ok) {
        const createdClub = await response.json();
        clubs.push(createdClub);
        populateCategories(clubs);
        if (createdClub.admin === currentUser.id) {
          currentUserClub = createdClub;
        }
        await fetchUserClubs();
        currentPage = 1;
        displayClubs(clubs);
        newClubOverlay.classList.add("hidden");
        newClubForm.reset();
      } else {
        console.error("Error creating club:", await response.text());
      }
    } catch (error) {
      console.error("Error creating club:", error);
    }
  });

  // --- Club Update / Delete ---
  updateClubButton.addEventListener("click", () => {
    if (!currentUserClub) {
      alert("You do not administer any club yet.");
      return;
    }
    document.getElementById("updateClubImage").value = currentUserClub.image_url || "";
    document.getElementById("updateClubDescription").value = currentUserClub.description || "";
    updateClubOverlay.classList.remove("hidden");
  });

  closeUpdateClubOverlay.addEventListener("click", () => {
    updateClubOverlay.classList.add("hidden");
  });

  updateClubSubmit.addEventListener("click", async () => {
    if (!currentUserClub) return;
    const updatedData = {
      image_url: document.getElementById("updateClubImage").value,
      description: document.getElementById("updateClubDescription").value,
      admin: currentUser.id
    };

    try {
      const response = await fetch(`http://localhost:5001/api/clubs/${currentUserClub._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedData)
      });
      if (response.ok) {
        currentUserClub = await response.json();
        await fetchClubs();
        await fetchUserClubs();
        displayClubs(clubs);
        updateClubOverlay.classList.add("hidden");
      } else {
        console.error("Error updating club:", await response.text());
      }
    } catch (error) {
      console.error("Error updating club:", error);
    }
  });

  deleteClubBtn.addEventListener("click", async () => {
    if (!currentUserClub) return;
    if (!confirm("Are you sure you want to delete this club? This action cannot be undone.")) {
      return;
    }
    try {
      const response = await fetch(`http://localhost:5001/api/clubs/${currentUserClub._id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ admin: currentUser.id })
      });
      if (response.ok) {
        clubs = clubs.filter(club => club._id !== currentUserClub._id);
        currentUserClub = null;
        populateCategories(clubs);
        displayClubs(clubs);
        updateClubOverlay.classList.add("hidden");
      } else {
        console.error("Error deleting club:", await response.text());
      }
    } catch (error) {
      console.error("Error deleting club:", error);
    }
  });

  // Initialize by fetching clubs and joined clubs, then display.
  async function initializeData() {
    await fetchClubs();
    await fetchUserClubs();
    populateCategories(clubs);
    displayClubs(clubs);
  }
  
  initializeData();
});
