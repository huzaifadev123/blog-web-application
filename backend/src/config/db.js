import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";

async function connectDB() {
    try {
        const instance = await mongoose.connect(`${process.env.MONGO_URI}/${DB_NAME}`);
        console.log(`MONGODB CONNECTED Successfully !!! host: ${instance.connection.host}`);
    } catch (error) {
        console.log("MongoDB Connection FAILED !!!", error.message || "Something went wrong");
        process.exit(1);
    }
}

export default connectDB;