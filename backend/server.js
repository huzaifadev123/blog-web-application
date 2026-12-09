import { app } from "./src/app.js";
import connectDB from "./src/config/db.js";

const PORT = process.env.PORT || 3000;

await connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server is running on port: ${PORT}`);
    })
}).catch((error) => {
    console.log("DB Connection FAILED!", error.message || "Something went wrong");
})
