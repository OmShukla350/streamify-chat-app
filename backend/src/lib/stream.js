// stream chat is a service that provides APIs for building chat applications
// It allows developers to add real-time messaging features to their applications easily

import {StreamChat} from "stream-chat";
import "dotenv/config";


const apiKey = process.env.STREAM_API_KEY;
const apiSecret = process.env.STREAM_API_SECRET;

if(!apiKey || !apiSecret){
    console.error("Stream API key or secret is missing in the environment variables.");
}


// The Streamchat.getInstance method is used to create an instance of the Stream chat client
// This instance is used to interact with the Stream chat service, allowing you to perform operations like // sending messages, creating channels, and managing users.
// The apiKey and apiSecret are used to authenticate the client with the Stream service.
const streamClient = StreamChat.getInstance(apiKey, apiSecret);


export const upsertStreamUser = async (userData) => {
    try {
        await streamClient.upsertUsers([userData]);
        // The upsertUser method is used to create or update a user in the Stream chat

        return userData;
        // If the user already exists, it updates the user with the new data provided in userData.
        // If the user does not exist, it creates a new user with the provided data.
        
    } catch (error) {
        console.error("Error upserting Stream user:", error);
        
    }
}

export const generateStreamToken = (userId) => {
    try {
        // ensure userId is a string
        const userIdStr = userId.toString();
        return streamClient.createToken(userIdStr);
    } catch (error) {
        console.error("Error generating stream token", error);
    }
}