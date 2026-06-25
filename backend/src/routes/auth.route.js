import express from 'express';
import { login, logout,  signup,onboard } from '../controllers/auth.controller.js';

import { protectRoute } from '../middleware/auth.middleware.js';

// This creates a new router object using Express.
// The router object is used to define routes (endpoints) for your application, grouping related routes together.
const router = express.Router();

router.post("/signup", signup);

router.post("/login", login);

router.post("/logout", logout);

router.post("/onboarding", protectRoute , onboard);

router.get("/me", protectRoute, (req, res) => {
    // This route is used to get the current user's information
    // The protectRoute middleware ensures that the user is authenticated before accessing this route
    res.status(200).json({success: true, user: req.user});
});


// This exports the router object as the default export from the file.
// It allows you to import and use this router in other parts of your application, typically in your main server file to handle authentication-related routes.
export default router;