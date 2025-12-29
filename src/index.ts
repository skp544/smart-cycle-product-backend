import "express-async-error";
import "dotenv/config";
import express from "express";
import authRouter from "./routes/auth.route";
import connectDB from "./db";
// import formidable from "formidable";
import path from "path";
import productRouter from "./routes/product.route";
import { sendErrorResponse } from "./utils/helper";

const app = express();

app.use(express.static("src/public"));

connectDB();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const PORT = process.env.PORT || 8000;

// app.post("/upload-file", async (req, res) => {
//   const form = formidable({
//     uploadDir: path.join(__dirname, "public"),
//     filename(name, ext, part, form) {
//       console.log("name", name);
//       console.log("ext", ext);
//       console.log("part", part);
//       return Date.now() + "_" + part.originalFilename;
//     },
//     keepExtensions: true,
//   });

//   await form.parse(req);

//   res.send();
// });

app.use("/api/auth", authRouter);
app.use("/api/product", productRouter);

app.use(function (err, req, res, next) {
  console.error(err);
  res.status(500).json({ message: err.message, success: false });
} as express.ErrorRequestHandler);

app.use((req, res) => {
  sendErrorResponse({ res, message: "Not Found", statusCode: 404 });
});

app.listen(PORT, () => {
  console.log(`Server is running on port http://localhost:${PORT}`);
});
