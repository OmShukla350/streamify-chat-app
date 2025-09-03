import express from 'express';
import { get } from 'mongoose';
import { protectRoute } from '../middleware/auth.middleware.js';
import { getRecommendedUsers, getMyFriends,sendFriendRequest,acceptFriendRequest, getFriendRequests, getOutgoingFriendReqs } from '../controllers/user.controller.js';

const router = express.Router();

// this line will apply the protectRoute middleware to all the routes in user.route.js
router.use(protectRoute);

router.get("/", getRecommendedUsers);
router.get("/friends", getMyFriends); 

router.post("/friend-request/:id", sendFriendRequest);
router.put("/friend-request/:id/accept", acceptFriendRequest);

router.get("/friend-request", getFriendRequests);
router.get("/outgoing-friend-request", getOutgoingFriendReqs);

export default router;

