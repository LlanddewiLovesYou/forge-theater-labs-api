const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { connectDb } = require("./src/models");
const dotenv = require("dotenv");
const dotenvExpand = require("dotenv-expand");

dotenvExpand.expand(dotenv.config());

const UserRouter = require("./src/routes/UserRouter");
const OAuthRouter = require("./src/routes/OAuthRouter");
const HealthRouter = require("./src/routes/HealthRouter");
const BioRouter = require("./src/routes/BioRouter");
const WhiteListRouter = require("./src/routes/WhiteListRouter");
const PodcastRouter = require("./src/routes/PodcastRouter");
const BackgroundPhotoRouter = require("./src/routes/BackgroundPhotoRouter");

const app = express();
const port = process.env.PORT || 5000;
const allowedOrigins = (process.env.CORS_URLS || process.env.CORS_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/health", HealthRouter);
app.use("/users", UserRouter);
app.use("/auth", OAuthRouter);
app.use("/bios", BioRouter);
app.use("/whitelist", WhiteListRouter);
app.use("/podcasts", PodcastRouter);
app.use("/background-photo", BackgroundPhotoRouter);

connectDb().then(() => {
  app.listen(port, "0.0.0.0", () =>
    console.log(`${process.env.PROJECT_NAME}-${process.env.NODE_ENV} is listening on port ${port}`),
  );
});
