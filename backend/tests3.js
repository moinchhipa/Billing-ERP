import fs from "fs";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import dotenv from "dotenv";
import { s3 } from "./src/utils/s3.js";

dotenv.config();

const file = fs.createReadStream("./test.txt");

const command = new PutObjectCommand({
  Bucket: process.env.AWS_BUCKET_NAME,
  Key: "test.txt",
  Body: file,
});

await s3.send(command);

console.log("Upload successful!");
