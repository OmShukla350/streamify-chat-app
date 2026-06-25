import User from "../models/User.model.js";
import { upsertStreamUser } from "../lib/stream.js";
// User model is imported to interact with the user data in the database
// upsertStreamUser is a function that interacts with the Stream chat service to create or update a user
// It is used to ensure that the user exists in the Stream chat service when they sign up
import cloudinary from "../lib/cloudinary.js";
import jwt from "jsonwebtoken";
// jwt is a library to create and verify JSON Web Tokens

export async function signup(req, res) {
   const{email, password, fullName} = req.body;

   try {
    if(!email || !password || !fullName){
        return res.status(400).json({message : "All fields are required"});
    }    

    if(password.length < 8){
        return res.status(400).json({message : "Password must be at least 8 characters long"});
    }

    // Regular expression to validate email format
    // This regex checks for a basic email format:
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
  return res.status(400).json({ message: "Invalid email format" });
}

   const existingUser = await User.findOne({email});
   if(existingUser){
    return res.status(400).json({message : "Email already exists , please use different email"});
   }

   const newUser = await User.create({
    email,
    password,
    fullName,
   })
   console.log("Upserting Stream user with ID:", newUser._id.toString());
//    console.log(randomAvatar);

   try {
    await upsertStreamUser({
    id: newUser._id.toString(),
    name: newUser.fullName,
    image: newUser.profilePicture || ""
   });
   console.log(`Stream user created or updated successfully for ${newUser.fullName}`);
   } catch (error) {
    console.error("Error creating/updating Stream user:", error.message);
    
   }
   const token = jwt.sign({userId : newUser._id}, process.env.JWT_SECRET_KEY, {
    expiresIn: "7d",
   });

   res.cookie("jwt", token,{
    maxAge : 7 * 24 * 60 * 60 * 1000,
    httpOnly: true, // This ensures the cookie is not accessible via JavaScript
    sameSite : "strict", // This helps prevent CSRF attacks
    secure : process.env.NODE_ENV === "production", // Use secure cookies in production
   });

   res.status(201).json({ success: true, user: newUser });
   } catch (error) {
     console.log("Error in signup controller:", error);
        res.status(500).json({message : "Internal server error"});
   }
}

export async function login(req, res) {
    try {
        const { email, password } = req.body;

        if(!email || !password){
            return res.status(401).json({message : "All fields are required"});
        }

        const user = await User.findOne({email});
        if(!user){
            // Port 401 is used for unauthorized access
            // This means the user does not exist in the database
            return res.status(401).json({message : "Invalid email or password"});
        }

        const isPasswordCorrect = await user.matchPassword(password);
        if(!isPasswordCorrect){
            return res.status(401).json({message : "Invalid email or password"});
        }

        const token = jwt.sign({userId : user._id}, process.env.JWT_SECRET_KEY, {
    expiresIn: "7d",
   });

   res.cookie("jwt", token,{
    maxAge : 7 * 24 * 60 * 60 * 1000,
    httpOnly: true, // This ensures the cookie is not accessible via JavaScript
    sameSite : "strict", // This helps prevent CSRF attacks
    secure : process.env.NODE_ENV === "production", // Use secure cookies in production
   });

   res.status(200).json({success: true, user})

    } catch (error) {
        console.log("Error in login controller", error.message);
        res.status(500).json({message : "Internal Server error"});
        
    }
}   

export function logout(req, res) {
   res.clearCookie("jwt");
   res.status(200).json({success : true, message : "logout successful"})
}

export async function onboard(req, res) {
    // This function is intended to handle user onboarding after login or signup

    try {
        const userId = req.user._id;
        // req.user is set by the protectRoute middleware, which verifies the JWT and retrieves the user from the database

const {
  fullName,
  bio,
  nativeLanguage,
  learningLanguage,
  location,
  profilePicture,
} = req.body;

        if(!fullName || !bio || !nativeLanguage || !learningLanguage || !location){
            return res.status(400).json({
                message : "All fields are required",
                missingFields : [
                    !fullName && "fullName",
                    !bio && "bio",
                    !nativeLanguage && "nativeLanguage",
                    !learningLanguage && "learningLanguage",
                    !location && "location"
                ].filter(Boolean),

            });
        }
         let imageUrl = req.user.profilePicture;

if (profilePicture) {
  const result = await cloudinary.uploader.upload(profilePicture, {
    folder: "streamify/profile-pictures",
  });

  imageUrl = result.secure_url;
}
        const updatedUser = await User.findByIdAndUpdate(
  userId,
  {
    fullName,
    bio,
    nativeLanguage,
    learningLanguage,
    location,
    profilePicture: imageUrl,
    isOnboarded: true,
  },
  { new: true }
);

        if(!updatedUser) return res.status(404).json({message : "User not found"});

        // After updating the user, we also want to ensure that the user exists in the Stream chat service
        // This is important for enabling chat features in the application

        try {
            await upsertStreamUser({
            id: updatedUser._id.toString(),
            name: updatedUser.fullName,
            image: updatedUser.profilePicture || ""
        });
         console.log(`Stream user updated after onboarding for ${updatedUser.fullName}`);
        } catch (streamError) {
            console.log("Error updating stream user onboarding", streamError.message);
        }

        

         res.status(200).json({success : true, user : updatedUser})
    } catch (error) {
        console.error("Onboarding error", error);
        res.status(500).json({message : "Internal server error"});
    }
}

