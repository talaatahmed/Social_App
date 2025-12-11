import mongoose from "mongoose";

export async function dbConnection() {
  try {
    await mongoose.connect(process.env.DB_URL_LOCAL as string);
    console.log("Database Connected");
  } catch (error) {
    console.log("Error conntectin to DB", error);
  }
}
