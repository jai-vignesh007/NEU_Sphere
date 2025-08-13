document.addEventListener("DOMContentLoaded", function () {
  // Get the container where friend cards will be rendered
  const friendsContainer = document.getElementById("friendsContainer");

  // Assume current user's ID is stored in localStorage (set during login)
  const currentUserId = localStorage.getItem("userId");

  // Fetch all users from the backend (excluding the current user)
  async function fetchFriends() {
    try {
      const response = await fetch("http://localhost:5001/api/friends");
      if (!response.ok) {
        throw new Error("Error fetching friends");
      }
      const users = await response.json();
      console.log("Fetched users:", users);

      // Optionally filter out the current user from the list
      const friends = users.filter(user => user._id !== currentUserId);
      renderFriends(friends);
    } catch (error) {
      console.error("Error fetching friends:", error);
      friendsContainer.innerHTML = "<p>Error loading friends.</p>";
    }
  }

  // Render friend cards inside the container
  function renderFriends(friends) {
    friendsContainer.innerHTML = ""; // clear container
    if (friends.length === 0) {
      friendsContainer.innerHTML = "<p>No friends found.</p>";
      return;
    }
    friends.forEach(friend => {
      const card = document.createElement("div");
      card.classList.add("friend-card");

      // Create card content HTML
      card.innerHTML = `
        <h5>${friend.firstName} ${friend.lastName}</h5>
        <p>${friend.email}</p>
        <button class="follow-btn" data-userid="${friend._id}">Follow</button>
      `;
      friendsContainer.appendChild(card);
    });
    addFollowListeners();
  }

  // Add event listeners to all follow buttons
  function addFollowListeners() {
    const followButtons = document.querySelectorAll(".follow-btn");
    followButtons.forEach(button => {
      button.addEventListener("click", async function () {
        const followedId = this.getAttribute("data-userid");
        // Prepare payload for follow action
        const payload = {
          followerId: currentUserId,
          followedId: followedId
        };

        try {
          const response = await fetch("http://localhost:5001/api/follow", {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
          });
          const result = await response.json();
          if (response.ok) {
            alert("Followed successfully!");
            // Update button state
            this.textContent = "Following";
            this.classList.add("following");
            this.disabled = true;
          } else {
            alert("Error: " + result.message);
          }
        } catch (error) {
          console.error("Error following user:", error);
          alert("Error following user.");
        }
      });
    });
  }

  // Initial fetch of friends
  fetchFriends();
});
