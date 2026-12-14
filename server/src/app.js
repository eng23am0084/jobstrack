const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const routes = require("./routes/applicationRoutes");
const errorHandler = require("./middleware/errorHandler");
const AppError = require("./utils/AppError");

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  })
);
app.use(morgan("dev"));
app.use(express.json({ limit: "100kb" }));

app.use("/api", routes);

app.use((req, res, next) =>
  next(new AppError(`Cannot ${req.method} ${req.originalUrl}`, 404))
);

app.use(errorHandler);

module.exports = app;
