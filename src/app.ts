import express, { type Application } from "express";
import sendResponse from "./utils/sendResponse";

const app: Application = express();

app.get("/", (req, res) => {
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Welcome to EventHive API",
    data: {},
  });
});

export default app;
