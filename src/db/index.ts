import { connect } from "mongoose";

const uri = "mongodb://localhost:27017/smart-cycle-market";

const connectDB = () => {
  connect(uri)
    .then(() => {
      console.log("Connected to database");
    })
    .catch((error) => {
      console.log("Failed to connect to database", error.message);
      process.exit(1);
    });
};

export default connectDB;
