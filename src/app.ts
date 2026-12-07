import express, { type Application } from "express";
import sendResponse from "./utils/sendResponse";
import { authRoute } from "./modules/auth/auth.route";
import { notFound } from "./middleware/notFound";
import { globalErrorHandler } from "./middleware/globalErrorHandler";
import { eventRoute } from "./modules/event/event.route";
import { bookingsRouter } from "./modules/bookings/bookings.route";

const app: Application = express();

app.use(express.json());

app.get("/", (req, res) => {
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Welcome to EventHive API",
    data: {},
  });
});

app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventRoute);
app.use("/api/v1/bookings", bookingsRouter);

app.use(notFound);
app.use(globalErrorHandler);

export default app;
