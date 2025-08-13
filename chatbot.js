(function () {
    // Get all chatbot elements
    const chatbotToggle = document.getElementById("chatbot-toggle");
    const chatbotBox = document.getElementById("chatbot-box");
    const chatbotClose = document.getElementById("chatbot-close");
    const chatbotInput = document.getElementById("chatbot-input");
    const chatbotSend = document.getElementById("chatbot-send");
    const chatbotMessages = document.getElementById("chatbot-messages");
  
    // Check if elements exist
    if (!chatbotToggle || !chatbotBox || !chatbotClose || !chatbotInput || !chatbotSend || !chatbotMessages) {
      console.error("Chatbot elements not found. Ensure that the chatbot HTML is loaded before this script runs.");
      return;
    }
  
    // Utility function: scrolls the messages container to the bottom
    function scrollToBottom() {
      chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    }
  
    // Toggle the dialogue box when the blue circle is clicked
    chatbotToggle.addEventListener("click", function () {
      if (chatbotBox.classList.contains("hidden")) {
        // Opening the box: clear previous messages and add welcome message
        chatbotMessages.innerHTML = "";
        chatbotBox.classList.remove("hidden");
  
        const welcomeMessage = document.createElement("div");
        welcomeMessage.classList.add("bot-message");
        welcomeMessage.textContent = "Hi, welcome. How can I help you?";
        chatbotMessages.appendChild(welcomeMessage);
        scrollToBottom();
      } else {
        // Closing the box: hide it and clear messages
        chatbotBox.classList.add("hidden");
        chatbotMessages.innerHTML = "";
      }
    });
  
    // Close button: hide the dialogue box and clear messages
    chatbotClose.addEventListener("click", function () {
      chatbotBox.classList.add("hidden");
      chatbotMessages.innerHTML = "";
    });
  
    // Send message when the send button is clicked
    chatbotSend.addEventListener("click", sendMessage);
  
    // Allow sending message with Enter key
    chatbotInput.addEventListener("keypress", function (e) {
      if (e.key === "Enter") {
        sendMessage();
      }
    });
  
    // Function to handle sending messages and simulating a bot response
    function sendMessage() {
      const userText = chatbotInput.value.trim();
      if (!userText) return;
  
      // Create and append the user's message
      const userMessage = document.createElement("div");
      userMessage.classList.add("user-message");
      userMessage.textContent = userText;
      chatbotMessages.appendChild(userMessage);
  
      // Clear the input field and scroll to the bottom
      chatbotInput.value = "";
      scrollToBottom();
  
      // Simulate an AI response after a delay (500ms)
      setTimeout(() => {
        const botMessage = document.createElement("div");
        botMessage.classList.add("bot-message");
        botMessage.textContent = getBotResponse(userText);
        chatbotMessages.appendChild(botMessage);
        scrollToBottom();
      }, 500);
    }
  
    // Global function for quick replies (if you have quick option buttons)
    window.sendQuickMessage = function (text) {
      chatbotInput.value = text;
      sendMessage();
    };
  
    // Function to simulate an AI response based on user input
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
    
    
    

    // Function to get the personalized response from your backend (which calls OpenAI)
    // async function getOpenAIResponse(userText) {
    //     try {
    //     const response = await fetch("http://localhost:5001/chat", {
    //         method: "POST",
    //         headers: { "Content-Type": "application/json" },
    //         body: JSON.stringify({ message: userText })
    //     });
    //     const data = await response.json();
    //     return data.reply || "I'm sorry, I couldn't process your request.";
    //     } catch (error) {
    //     console.error("Error fetching OpenAI response:", error);
    //     return "I'm sorry, something went wrong.";
    //     }
    // }
    
    // // Update the sendMessage function to use the OpenAI API
    // function sendMessage() {
    //     const userText = chatbotInput.value.trim();
    //     if (!userText) return;
    
    //     // Create and append the user's message
    //     const userMessage = document.createElement("div");
    //     userMessage.classList.add("user-message");
    //     userMessage.textContent = userText;
    //     chatbotMessages.appendChild(userMessage);
    
    //     // Clear input and scroll to bottom
    //     chatbotInput.value = "";
    //     scrollToBottom();
    
    //     // Call the OpenAI API via your backend
    //     getOpenAIResponse(userText)
    //     .then(botResponse => {
    //         const botMessage = document.createElement("div");
    //         botMessage.classList.add("bot-message");
    //         botMessage.textContent = botResponse;
    //         chatbotMessages.appendChild(botMessage);
    //         scrollToBottom();
    //     });
    // }
  
  })();
  