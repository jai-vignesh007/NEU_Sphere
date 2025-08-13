document.addEventListener("DOMContentLoaded", function () {
  const postButton = document.querySelector(".btn-primary");
  const postInput = document.querySelector("textarea");
  const feedContainer = document.querySelector(".feed");
  const imageButton = document.querySelector(".btn-light i.fa-image").parentElement;
  const fileInput = document.createElement("input");
  const previewContainer = document.createElement("div");
  fileInput.type = "file";
  fileInput.accept = "image/*";
  fileInput.style.display = "none";
  previewContainer.style.marginTop = "10px";
  document.body.appendChild(fileInput);

  let selectedImageUrl = "";

  imageButton.addEventListener("click", function () {
    fileInput.click();
  });

  fileInput.addEventListener("change", function () {
    if (fileInput.files.length > 0) {
      const reader = new FileReader();
      reader.onload = function (e) {
        selectedImageUrl = e.target.result;
        previewContainer.innerHTML = `<img src="${selectedImageUrl}" class="img-fluid rounded mt-2" alt="Selected Image" style="max-width: 100%; height: auto;" />`;
        postInput.parentNode.appendChild(previewContainer);
      };
      reader.readAsDataURL(fileInput.files[0]);
    }
  });

  postButton.addEventListener("click", async function () {
    const postText = postInput.value.trim();
    if (postText === "" && selectedImageUrl === "") {
      return; // Do nothing if no content
    }
    
    // Prepare the payload; ensure userId is available in localStorage
    const userId = localStorage.getItem('userId');
    const payload = {
      userId: userId,
      content: postText,
      imageUrl: selectedImageUrl
    };
  
    try {
      // Send a POST request to your API endpoint
      const response = await fetch('http://localhost:5001/api/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
  
      const result = await response.json();
  
      if (response.ok) {
        console.log("Post created:", result.post);
        // Remove the createPost() call here so that the UI update happens solely via the Socket.IO event.
        // The new post event from the server will trigger the client-side listener:
        // socket.on('newPost', (postData) => { createPost(...); });
      } else {
        console.error("Error creating post:", result.message);
      }
    } catch (error) {
      console.error("Error during POST request:", error);
    }
  
    // Clear the input and preview
    postInput.value = "";
    previewContainer.innerHTML = "";
    selectedImageUrl = "";
  });
  

  // Updated createPost function to accept additional parameters
  function createPost(postText, imageUrl, username = "Deepak Zedler", avatarUrl = "./assets/profile.jpg", timestamp = "Just now") {
    if (postText === "" && imageUrl === "") return;

    // Create new post elements
    const postCard = document.createElement("div");
    postCard.classList.add("card", "mb-4", "shadow-sm");

    let imageTag = imageUrl ? `<img src="${imageUrl}" class="img-fluid rounded mt-2" alt="Uploaded Image" />` : "";

    postCard.innerHTML = `
      <div class="card-header d-flex align-items-center">
          <img src="${avatarUrl}" class="rounded-circle me-3" alt="Avatar" width="40" height="40" />
          <div>
              <h6 class="mb-0">${username} <img src="./assets/husky-badge.png" alt="Husky Badge" class="verified-logo" width="20" height="20"></h6>
              <small class="text-muted">${timestamp ? new Date(timestamp).toLocaleString() : "Just now"}</small>
          </div>
      </div>
      <div class="card-body">
          <p>${postText}</p>
          ${imageTag}
      </div>
      <div class="card-footer">
          <div class="btn-group" role="group">
              <button type="button" class="btn btn-light"><i class="fas fa-thumbs-up"></i></button>
              <button type="button" class="btn btn-light"><i class="fas fa-comment"></i></button>
              <button type="button" class="btn btn-light"><i class="fas fa-share-alt"></i></button>
          </div>
      </div>
    `;
    feedContainer.prepend(postCard);
  }

  // Expose createPost globally so that Socket.IO event handlers in the HTML can access it
  window.createPost = createPost;
});

document.addEventListener("DOMContentLoaded", function () {
  const darkModeToggle = document.getElementById("checkbox");
  const body = document.body;

  // Apply previously saved dark mode preference
  const isDarkMode = localStorage.getItem("dark-mode") === "enabled";
  darkModeToggle.checked = isDarkMode; // Set the toggle state based on saved preference
  if (isDarkMode) {
    body.classList.add("dark-mode");
  }

  // Dark mode toggle functionality
  darkModeToggle.addEventListener("change", function () {
    if (darkModeToggle.checked) {
      body.classList.add("dark-mode");
      localStorage.setItem("dark-mode", "enabled");
    } else {
      body.classList.remove("dark-mode");
      localStorage.setItem("dark-mode", "disabled");
    }
  });
});

document.addEventListener('DOMContentLoaded', function () {
  const mobileMessageIcon = document.getElementById('mobileMessageIcon');
  const mobileMessagePanel = document.getElementById('mobileMessagePanel');
  const closeMessagePanel = document.getElementById('closeMessagePanel');

  // Show the message panel
  mobileMessageIcon.addEventListener('click', function () {
    mobileMessagePanel.classList.add('active');
  });

  // Hide the message panel
  closeMessagePanel.addEventListener('click', function () {
    mobileMessagePanel.classList.remove('active');
  });
});

document.addEventListener("DOMContentLoaded", function() {
  var themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      document.body.classList.toggle("dark-mode");
      var icon = this.querySelector("i");
      if (document.body.classList.contains("dark-mode")) {
        icon.classList.remove("fa-moon");
        icon.classList.add("fa-sun");
      } else {
        icon.classList.remove("fa-sun");
        icon.classList.add("fa-moon");
      }
    });
  }
});

document.addEventListener("DOMContentLoaded", function() {
  const messagesIcon = document.getElementById("messagesIcon");
  const messageSidebar = document.getElementById("messageSidebar");
  const closeSidebarBtn = document.getElementById("closeSidebarBtn");

  if (messagesIcon && messageSidebar) {
    // Open the sidebar
    messagesIcon.addEventListener("click", function(e) {
      e.preventDefault(); // Stop the link's default behavior
      messageSidebar.classList.add("show");
    });
  }

  if (closeSidebarBtn && messageSidebar) {
    // Close the sidebar
    closeSidebarBtn.addEventListener("click", function() {
      messageSidebar.classList.remove("show");
    });
  }
});

document.addEventListener("DOMContentLoaded", function () {
  const storyOverlay = document.getElementById("storyOverlay");
  const storyContainer = document.getElementById("storyContainer");
  const closeStoryBtn = document.getElementById("closeStory");

  // Ensure overlay is hidden on page load (prevents refresh glitch)
  storyOverlay.classList.remove("active");

  // Function to Open Story
  window.openStory = function (storySrc, type) {
    storyContainer.innerHTML = ""; // Clear previous story

    if (type === "image") {
      storyContainer.innerHTML = `<img src="${storySrc}" alt="Story Image">`;
    } else if (type === "video") {
      storyContainer.innerHTML = `<video src="${storySrc}" autoplay loop controls></video>`;
    }

    storyOverlay.classList.add("active");
  };

  // Function to Close Story
  closeStoryBtn.addEventListener("click", function () {
    storyOverlay.classList.remove("active");
    storyContainer.innerHTML = "";
  });

  // Close story if clicking outside the card
  storyOverlay.addEventListener("click", function (event) {
    if (event.target === storyOverlay) {
      storyOverlay.classList.remove("active");
      storyContainer.innerHTML = "";
    }
  });
});

document.addEventListener("DOMContentLoaded", function () {
  const notificationIcon = document.getElementById("notificationIcon");
  const notificationDropdown = document.getElementById("notificationDropdown");
  const notificationList = document.querySelector(".notification-list");
  const notificationBadge = document.getElementById("notificationBadge");

  let notifications = [
    {
      type: "job",
      user: "New Job Alert",
      profilePic: "./assets/job.png",
      text: "Software Engineer Internship available at Google.",
      time: "Just now"
    },
    {
      type: "follow",
      user: "Isabella Meyer",
      profilePic: "./assets/user1.jpg",
      text: "started following you.",
      time: "2 hours ago"
    },
    {
      type: "like",
      user: "Victoria Lamb",
      profilePic: "./assets/user2.jpg",
      text: "liked your photo.",
      time: "13 hours ago",
      postImage: "./assets/content1.jpg"
    },
    {
      type: "comment",
      user: "Lloyd Stokes",
      profilePic: "./assets/user3.jpg",
      text: "commented: This is cool!",
      time: "1 day ago",
      postImage: "./assets/content2.jpg"
    }
  ];

  function renderNotifications() {
    notificationList.innerHTML = "";
    if (notifications.length > 0) {
      notificationBadge.classList.remove("d-none");
      notificationBadge.innerText = notifications.length;
    } else {
      notificationBadge.classList.add("d-none");
    }

    notifications.forEach((notif) => {
      let postImage = notif.postImage ? `<img src="${notif.postImage}" class="post-thumbnail">` : "";
      notificationList.innerHTML += `
        <div class="notification-item">
            <img src="${notif.profilePic}" alt="User">
            <div>
                <strong>${notif.user}</strong> ${notif.text}
                <div class="notification-time">${notif.time}</div>
            </div>
            ${postImage}
        </div>
      `;
    });
  }

  notificationIcon.addEventListener("click", function (event) {
    event.preventDefault();
    notificationDropdown.classList.toggle("active");
  });

  document.addEventListener("click", function (event) {
    if (!notificationIcon.contains(event.target) && !notificationDropdown.contains(event.target)) {
      notificationDropdown.classList.remove("active");
    }
  });

  renderNotifications();
});

document.addEventListener("DOMContentLoaded", function () {
  const profileBtn = document.getElementById("profileDropdownBtn");
  const dropdown = document.getElementById("profileDropdown");

  profileBtn.addEventListener("click", function (event) {
    event.preventDefault();
    dropdown.classList.toggle("active");
  });

  // Close dropdown when clicking outside
  document.addEventListener("click", function (event) {
    if (!profileBtn.contains(event.target) && !dropdown.contains(event.target)) {
      dropdown.classList.remove("active");
    }
  });
});

document.addEventListener("DOMContentLoaded", function () {
  const sidebarToggle = document.getElementById("leftSidebarToggle");
  const leftSidebar = document.getElementById("leftSidebar");

  if (sidebarToggle && leftSidebar) {
    // Toggle sidebar open/close on click
    sidebarToggle.addEventListener("click", function () {
      leftSidebar.classList.toggle("open");
    });

    // Close sidebar if user clicks outside of it
    document.addEventListener("click", function (event) {
      if (!leftSidebar.contains(event.target) && !sidebarToggle.contains(event.target)) {
        leftSidebar.classList.remove("open");
      }
    });
  }
});
// Toggle Message Sidebar
document.querySelector('#messageToggle').addEventListener('click', () => {
  const sidebar = document.querySelector('.message-sidebar');
  sidebar.classList.toggle('show');
});

// Ashwatha
document.addEventListener("DOMContentLoaded", function () {
  const chatbotToggle = document.getElementById("chatbot-toggle");
  const chatbotBox = document.getElementById("chatbot-box");
  const chatbotClose = document.getElementById("chatbot-close");
  const chatbotInput = document.getElementById("chatbot-input");
  const chatbotSend = document.getElementById("chatbot-send");
  const chatbotMessages = document.getElementById("chatbot-messages");

  // Toggle visibility when the toggle button is clicked
  chatbotToggle.addEventListener("click", function () {
    chatbotBox.classList.toggle("hidden");
  });

  // Hide the chatbot box when close button is clicked
  chatbotClose.addEventListener("click", function () {
    chatbotBox.classList.add("hidden");
  });

  // Send message when send button is clicked
  chatbotSend.addEventListener("click", sendMessage);

  // Allow sending message on Enter key
  chatbotInput.addEventListener("keypress", function (e) {
    if (e.key === "Enter") sendMessage();
  });

  function sendMessage() {
    const userText = chatbotInput.value.trim();
    if (!userText) return;
    
    // Create and append user message
    const userMessage = document.createElement("div");
    userMessage.classList.add("user-message");
    userMessage.textContent = userText;
    chatbotMessages.appendChild(userMessage);
    chatbotInput.value = "";
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;

    // Simulate an AI response after 500ms
    setTimeout(() => {
      const botMessage = document.createElement("div");
      botMessage.classList.add("bot-message");
      botMessage.textContent = getBotResponse(userText);
      chatbotMessages.appendChild(botMessage);
      chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    }, 500);
  }

  // Global function for quick replies
  window.sendQuickMessage = function (text) {
    chatbotInput.value = text;
    sendMessage();
  };

  // Simple AI response function
  function getBotResponse(userText) {
    const text = userText.toLowerCase();
  
    if (text.includes("profile")) {
      return "To view your profile, click the **Profile** icon in the top‑right corner. 📌";
    }
    if (text.includes("notifications") || text.includes("alerts")) {
      return "You’ll find your latest notifications under the **Notifications** bell icon at the top. 🔔";
    }
    if (text.includes("feed") || text.includes("news")) {
      return "Open the **News Feed** tab from the left sidebar to catch up on updates. 📰";
    }
    if (text.includes("friends") || text.includes("connections")) {
      return "Head over to the **Friends** section in the main menu to find and add connections. 🤝";
    }
    if (text.includes("events") || text.includes("upcoming")) {
      return "Click **Events** in the top navigation bar to see all upcoming campus activities. 🎉";
    }
    if (
      text.includes("jobs") ||
      text.includes("internships") ||
      text.includes("career")
    ) {
      return "Go to the **Jobs & Internships** page via the Careers menu to explore opportunities. 💼";
    }
    if (text.includes("marketplace") || text.includes("buy") || text.includes("sell")) {
      return "Select **Marketplace** from the main menu to browse items or post your own. 🛒";
    }
    if (text.includes("chat") || text.includes("message") || text.includes("inbox")) {
      return "Open **Chat** (speech‑bubble icon) in the bottom toolbar to view your messages. 💬";
    }
    if (text.includes("study") || text.includes("tutor") || text.includes("assistant")) {
      return "Click **Study Assistant** in the sidebar to get AI‑powered help. 📚";
    }
    if (text.includes("notes") || text.includes("lecture")) {
      return "Navigate to **Lecture Notes** under the Study menu to review your documents. 📝";
    }
    if (text.includes("hub") || text.includes("groups") || text.includes("community")) {
      return "Select **University Hubs** from the top nav to join student groups. 🏫";
    }
    if (text.includes("vote") || text.includes("poll") || text.includes("election")) {
      return "Go to **Campus Vote** in your dashboard to participate in polls. 🗳️";
    }
    if (text.includes("settings") || text.includes("preferences")) {
      return "Click the **Settings** gear icon (bottom‑left) to adjust your preferences. ⚙️";
    }
    if (text.includes("help") || text.includes("support") || text.includes("faq")) {
      return "Open **Help & Support** from the side menu if you need assistance. 🤗";
    }
    if (text.includes("logout") || text.includes("sign out")) {
      return "Click **Log Out** in the user menu (top‑right) to sign out. 👋";
    }
  
    // Fallback
    return "I’m not sure about that—which feature are you looking for? 😊";
  }
  
});
