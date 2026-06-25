import mongoose from "mongoose";
import bcrypt from "bcryptjs";
//bcrypt is a library to hash passwords
// mongoose is an ODM (Object Data Modeling) library for MongoDB and Node.js
// It provides a schema-based solution to model your application data.


// timestamps will add createdAt and updatedAt fields to the schema
// This is useful for tracking when a user was created and last updated

const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
        minlength: 8,
    },
    bio: {
        type: String,
        default: "",
    },
    profilePicture: {
        type: String,
        default: "",
    },
    nativeLanguage: {
        type: String,
        default: "",
    },
    learningLanguage: {
        type: String,
        default: "",
    },
    location: {
        type: String,
        default: "",
    },
    isOnboarded: {
        type: Boolean,
        default: false,
    },
    friends: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
    }],
},{timestamps: true});

userSchema.pre("save", async function(next){

    if(!this.isModified("password")) {
        return next(); // If the password is not modified, skip hashing
    }
    try {
        // salt is a random string that is added to the password before hashing
        // This makes it more secure by ensuring that even if two users have the same password
        const salt = await bcrypt.genSalt(10); // Generate a salt with 10 rounds
        this.password = await bcrypt.hash(this.password, salt); // Hash the password with the salt

        next(); // Call the next middleware function in the stack
    } catch (error) {
        next(error); // If an error occurs, pass it to the next middleware
    }

});

userSchema.methods.matchPassword = async function(enteredPassword){
    const isPasswordCorrect= await bcrypt.compare(enteredPassword, this.password);
    // This method compares the entered password with the hashed password stored in the database
    // It returns true if they match, false otherwise
    return isPasswordCorrect;
}


const User = mongoose.model("User", userSchema);

//prehooks are middleware functions that run before or after certain events in the lifecycle of a document
// For example, you can use a prehook to hash a user's password before saving it to the database.


export default User;