// test-socket.js
const io = require("socket.io-client");

// Update the URL and port if needed. Here we assume port 5001.
const socket = io("http://localhost:5001");

socket.on("connect", () => {
  console.log("Connected to the server. Socket ID:", socket.id);
  // Join a test room with an arbitrary test user id
  socket.emit("joinRoom", "nodeTestUser");
});

socket.on("newPost", (data) => {
  console.log("Received newPost event:", data);
});

// Optionally, simulate emitting an event after connection.
setTimeout(() => {
  const testPost = {
    content: "Test post from node client",
    imageUrl: "",
    username: "NodeTester",
    avatarUrl: "./assets/profile.jpg",
    timestamp: Date.now()
  };
  socket.emit("newPost", testPost);
  console.log("Emitted newPost event:", testPost);
}, 2000);

// Keep the process running so you can observe events.
