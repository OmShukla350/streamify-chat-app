// express package is basically a web framework for Node.js
// It simplifies the process of building web applications and APIs and is widely used in the Node.js ecosystem.
// It provides a robust set of features for web and mobile applications, including routing, middleware support.
import express from 'express';
import "dotenv/config";
import cors from 'cors';
// cors is a middleware that enables Cross-Origin Resource Sharing (CORS) in Express.js applications
// It allows your server to specify which domains are allowed to access its resources, which is crucial for security and functionality in web applications.
// CORS is a security feature implemented by web browsers to prevent malicious websites from making requests to other domains without permission.
import authRoutes from './routes/auth.route.js';
import userRoutes from './routes/user.route.js';
import chatRoutes from './routes/chat.route.js';
import { connectDB } from './lib/db.js';
// Load environment variables from .env file
// The dotenv package is used to load environment variables from a .env file into process.env.
// This allows you to keep sensitive information like API keys and database credentials out of your source code.

import cookieParser from 'cookie-parser';
// cookie-parser is a middleware for Express.js that parses cookies attached to the client request object.
import { protectRoute } from './middleware/auth.middleware.js';
import path from 'path';


const app = express();
const PORT = process.env.PORT;

const __dirname = path.resolve(); // Get the current directory name

app.use(cors({
    origin: "http://localhost:5173", // Update with your frontend URL
    credentials: true, // This allows frontend to send cookies with requests
}));

//app.use(cors()); // This middleware enables CORS for all routes and origins
// It allows your server to accept requests from different origins, which is essential for modern web applications

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true })); // Middleware to parse JSON request bodies
// This middleware is used to parse incoming request bodies in a middleware before your handlers, available under the req.body property.

app.use(cookieParser()); // Middleware to parse cookies from the request
// This middleware is used to parse cookies attached to the client request object, making them available under req.cookies.

app.use("/api/auth" , authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/chat", chatRoutes);

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/dist")));

  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend", "dist", "index.html"));
  });
}

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    connectDB(); // Connect to the MongoDB database
    });