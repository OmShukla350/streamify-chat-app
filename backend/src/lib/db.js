// mongoose package is imported to interact with MongoDB.   
// This package provides a schema-based solution to model your application data.    

import mongoose from 'mongoose';


// This function connects to the MongoDB database using Mongoose.
export const connectDB = async () => {
    try {
        // The connection string is retrieved from the environment variable MONGO_URI.
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB connected: ${conn.connection.host}`);
    } catch (error) {
        console.log("Error connecting to MongoDB:", error);
        process.exit(1); // Exit the process with failure
    }
}