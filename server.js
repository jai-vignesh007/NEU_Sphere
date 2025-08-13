// // server.js
// import express from "express";
// import fetch from "node-fetch";
// import bodyParser from "body-parser";
// import dotenv from "dotenv";
// import cors from "cors"; 

// dotenv.config();

// const app = express();
// const PORT = process.env.PORT || 5001;
// app.use(cors());
// app.use(bodyParser.json());

// app.post("/chat", async (req, res) => {
//   const userMessage = req.body.message;
//   try {
//     const response = await fetch("https://api.openai.com/v1/chat/completions", {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
//       },
//       body: JSON.stringify({
//         model: "gpt-3.5-turbo",
//         messages: [
//           { role: "system", content: "You are a helpful assistant." },
//           { role: "user", content: userMessage }
//         ],
//         temperature: 0.7,
//         max_tokens: 150
//       })      
//     });
//     const data = await response.json();
//     console.log(data)
//     const reply = data.choices && data.choices[0].message.content;
//     res.json({ reply: reply || "Sorry, I couldn't get a response." });
//   } catch (error) {
//     console.error("Error calling OpenAI API:", error);
//     res.status(500).json({ reply: "I'm sorry, something went wrong." });
//   }
// });

// app.listen(PORT, () => {
//   console.log(`Server is running on port ${PORT}`);
// });

// server.js
import dotenv from "dotenv";
dotenv.config();

// import jobRoutes from "./routes/jobRoutes.js";

import express from "express";
import fetch from "node-fetch";
import bodyParser from "body-parser";
import cors from "cors";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";

// Resolve __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import MongoDB backend routes (ensure file extensions are correct)
import jobRoutes from "./sphere-backend/routes/jobRoutes.js";
import gigRoutes from "./sphere-backend/routes/gigRoutes.js";
import clubRoutes from "./sphere-backend/routes/clubRoutes.js";

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware setup
app.use(express.json());
app.use(cors());
app.use(bodyParser.json());

// Serve static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static('public'));

// Connect to MongoDB Atlas
const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error("❌ MONGO_URI is not defined in .env");
  process.exit(1);
}

mongoose.connect(MONGO_URI)
  .then(() => console.log("✅ Connected to MongoDB Atlas"))
  .catch((err) => {
    console.error("❌ MongoDB Connection Error:", err);
    process.exit(1);
  });

// MongoDB API routes
app.use("/api", jobRoutes);
app.use("/api", gigRoutes);
app.use("/api", clubRoutes);

// Chatbot endpoint
app.post("/chat", async (req, res) => {
  const userMessage = req.body.message;
  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: "You are a helpful assistant." },
          { role: "user", content: userMessage }
        ],
        temperature: 0.7,
        max_tokens: 150
      })
    });
    const data = await response.json();
    const reply = data.choices && data.choices[0].message.content;
    res.json({ reply: reply || "Sorry, I couldn't get a response." });
  } catch (error) {
    console.error("Error calling OpenAI API:", error);
    res.status(500).json({ reply: "I'm sorry, something went wrong." });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
});
