const express = require("express");
const BackgroundPhotoController = require("../api/BackgroundPhotoController");
const { requireAuthMiddleware } = require("../middleware");
const { uploadSingleFile } = require("../middleware/upload");

const BackgroundPhotoRouter = express.Router();

BackgroundPhotoRouter.get("/", BackgroundPhotoController.readBackgroundPhotos);
// BackgroundPhotoRouter.post(
//   "/",
//   (req, res, next) => {
//     console.log("before multer:", req.headers["content-type"], req.body);
//     next();
//   },
//   uploadSingleFile,
//   (req, res, next) => {
//     console.log("after multer:", req.body, req.file?.originalname);
//     next();
//   },
//   BackgroundPhotoController.addBackgroundPhoto,
// );
BackgroundPhotoRouter.post(
  "/",
  requireAuthMiddleware,
  uploadSingleFile,
  BackgroundPhotoController.addBackgroundPhoto,
);
BackgroundPhotoRouter.delete(
  "/:id",
  requireAuthMiddleware,
  BackgroundPhotoController.deleteBackgroundPhoto,
);

module.exports = BackgroundPhotoRouter;
