import User from "../models/User.model.js";
import FriendRequest from "../models/FriendRequest.js";

export async function getRecommendedUsers(req, res){
    try {
        const currentUserId = req.user._id; // Get the current user's ID from the request object
        const currentUser = req.user; // Get the current user object from the request

        const recommendedUsers = await User.find({
            $and: [
                {_id : {$ne: currentUserId}}, // Exclude the current user
                {_id : {$nin: currentUser.friends}}, // Exclude friends of the current user
                {isOnboarded : true}
            ]
        });

        res.status(200).json(recommendedUsers);
        
    } catch (error) {
        console.error("Error in getRecommendedUsers controller", error.message);
        res.status(500).json({ message: "Internal Server Error" });
        
    }
}


export async function getMyFriends(req, res) {
    try {
        const user = await User.findById(req.user.id)
        .select("friends")
        .populate("friends", "fullName profilePicture nativeLanguage learningLanguage");

        res.status(200).json(user.friends);
    } catch (error) {
        console.error("Error in getMyFriends controller", error.message);
         res.status(500).json({ message: "Internal Server Error" });

    
        
    }
}

export async function sendFriendRequest(req, res) {
    try {
        const myId = req.user.id;
        // console.log(req.user);

        const {id : recipientId} = req.params;
        // console.log(req.params);

        // console.log("myId:", myId, "recipientId:", recipientId);


        //prevent sending friend request to ourself
        if(myId === recipientId) {
            console.log("Cannot send friend request to yourself");
            return res.status(400).json({ message: "You cannot send a friend request to yourself." });
        }

        // check if recipient exists or not
        const recipient = await User.findById(recipientId);
        if(!recipient){
            return res.status(404).json({ message: "Recipient not found." });
        }

        // check for already a friend
        if(recipient.friends.includes(myId)) {
            console.log("Already Friends");
            return res.status(400).json({ message: "You are already friends with this user." });
        }

        // check if request already exists
        const existingRequest = await FriendRequest.findOne({
            $or: [
                { sender: myId, recipient: recipientId },
                { sender: recipientId, recipient: myId }
            ]
        });

        if(existingRequest) {
            // console.log("Existing Request:", existingRequest);
            return res.status(400).json({ message: "Friend request already exists." });
        }
        
        // Create a new friend request
        const friendRequest = await FriendRequest.create({
            sender : myId,
            recipient : recipientId
        });

        res.status(201).json(friendRequest);
        // Optionally, you can also send a notification to the recipient here

    } catch (error) {
        console.error("Error in sendFriendRequest controller", error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
}

export async function acceptFriendRequest(req, res) {
    try {
        const {id : requestId} = req.params;

        const friendRequest = await FriendRequest.findById(requestId);

        if(!friendRequest) {
            return res.status(404).json({ message: "Friend request not found." });
        }

        // Verify that the current user is the recipient of the request
        if(friendRequest.recipient.toString() !== req.user.id) {
            return res.status(403).json({ message: "You are not authorized to accept this friend request." });
        }

        // Update the friend request status to accepted
        friendRequest.status = "accepted";
        await friendRequest.save();

        // Add both users to each other's friends list
        await User.findByIdAndUpdate(friendRequest.sender, {
            $addToSet: { friends: friendRequest.recipient }
        })

        //$addToSet ensures that the user is added to the friends list only if they are not already present
        // This prevents duplicates in the friends array
        await User.findByIdAndUpdate(friendRequest.recipient, {
            $addToSet: { friends: friendRequest.sender }
        })

        res.status(200).json({ message: "Friend request accepted successfully." });

    } catch (error) {
        console.error("Error in acceptFriendRequest controller", error.message);
        res.status(500).json({ message: "Internal Server Error" });
        
    }
}

export async function getFriendRequests(req, res){
    try {

        // fetch the incoming requests
        const incomingReqs = await FriendRequest.find({
            recipient : req.user.id,
            status : "pending"
        }).populate("sender", "profilePicture fullName nativeLanguage learningLanguage")

        // populate sender means getting its profile pic,fullName, nativeLanguage, learningLanguage
        
        const acceptedReqs = await FriendRequest.find({
            sender : req.user.id,
            status : "accepted"
        }).populate("recipient", "fullName profilePicture")

        res.status(200).json({incomingReqs, acceptedReqs});
        
    } catch (error) {
        console.error("Error in getFriendRequests controller", error.message);
        return res.status(500).json({message : "Internal server error"});
        
    }
}

export async function getOutgoingFriendReqs(req, res){
    try {
        const outgoingRequests = await FriendRequest.find({
            sender : req.user.id,
            status : "pending"
        }).populate("recipient", "fullName profilePicture learningLanguage nativeLanguage");

        res.status(200).json(outgoingRequests);
    } catch (error) {
        
        console.error("Error in getOutgoingFriendReqs controller", error.message);
        res.status(500).json({ message: "Internal Server Error" });
        
    }
}