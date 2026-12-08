

## 0. Set up the S3 bucket in AWS
- Sign in to the [AWS Console](https://console.aws.amazon.com/) and navigate to the S3 service.
- Click **Create bucket**.
  - **Bucket name**: must be globally unique (e.g. `forge-theater-labs-bios` — add a random suffix if it's taken).
  - **AWS Region**: pick one close to your users/server (e.g. `us-east-1`) and use the same value for `AWS_REGION` later.
  - **Object Ownership**: choose "ACLs disabled (recommended)" — this app uses a bucket policy instead of object ACLs.
  - **Block Public Access settings**: uncheck "Block all public access" (since bio images need to be publicly viewable), and acknowledge the warning checkbox.
  - Leave versioning/encryption/tags at defaults unless you have specific requirements, then click **Create bucket**.
- Add a bucket policy to allow public read access to objects:
  - Open the new bucket → **Permissions** tab → **Bucket policy** → **Edit** → paste the policy below (replace `BUCKET_NAME`) → **Save changes**.
- (Optional but recommended) Configure CORS if the frontend will ever upload directly to S3 (relevant for the presigned-URL follow-up in step 11) — **Permissions** tab → **Cross-origin resource sharing (CORS)** → **Edit** → paste the CORS config below, adjusting `AllowedOrigins` to your frontend's URL(s).
- Create an IAM user (or role) with programmatic access scoped to this bucket, rather than using root/admin credentials:
  - Go to the IAM service → **Users** → **Create user** (e.g. `forge-theater-labs-s3-uploader`), no console access needed.
  - **Attach policy**: create/attach a custom policy (see below) scoped to `s3:PutObject`/`s3:DeleteObject`/`s3:GetObject` on just this bucket, instead of using the broad `AmazonS3FullAccess` managed policy.
  - After creating the user, go to **Security credentials** → **Create access key** → choose "Application running outside AWS" (or similar) → copy the **Access key ID** and **Secret access key** — these go into `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` in step 2.
- Store the Access key ID, Secret access key, bucket name, and region somewhere safe (password manager) in addition to the `.env` file — the secret key is only shown once at creation time.

<details>
<summary>Reference code</summary>

```json
// Bucket policy (Permissions tab → Bucket policy) — replace BUCKET_NAME
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::BUCKET_NAME/*"
    }
  ]
}
```

```json
// CORS configuration (Permissions tab → CORS) — adjust AllowedOrigins
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST"],
    "AllowedOrigins": ["http://localhost:3000", "https://your-frontend-domain.com"],
    "ExposeHeaders": []
  }
]
```

```json
// IAM policy to attach to the uploader user — replace BUCKET_NAME
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowBioImageObjectAccess",
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::BUCKET_NAME/*"
    }
  ]
}
```

</details>

## 1. Dependencies
- Add `@aws-sdk/client-s3` and `@aws-sdk/s3-request-presigner` (v3 SDK, modular) and `multer` (to parse `multipart/form-data` uploads into memory buffers).

<details>
<summary>Reference code</summary>

```bash
npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner multer
```

</details>

## 2. Configuration ([.env](.env))
Add:
```
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_S3_BUCKET_NAME=forge-theater-labs-bios
```
(For local dev, could alternatively use a service like MinIO or LocalStack — optional follow-up.)

## 3. New util module — `src/util/s3.js`
- Instantiate a single shared `S3Client` using env vars.
- Export a `uploadImageToS3(buffer, mimeType, keyPrefix)` helper that:
  - Generates a unique object key (e.g. `bios/${uuid()}.${ext}`) using the existing `uuid` dependency.
  - Calls `PutObjectCommand` with the buffer, `ContentType`, and appropriate `ACL`/bucket policy (prefer bucket-level public-read policy over object ACLs, since ACLs are being deprecated on new buckets).
  - Returns the constructed public URL (`https://${bucket}.s3.${region}.amazonaws.com/${key}`) or a CloudFront URL if using a CDN.
- Export a `deleteImageFromS3(key)` helper using `DeleteObjectCommand`, needed for cleanup on bio delete/update-replace.

<details>
<summary>Reference code</summary>

```javascript
// src/util/s3.js
const { S3Client, PutObjectCommand, DeleteObjectCommand } = require("@aws-sdk/client-s3");
const { v4: uuidv4 } = require("uuid");
require("dotenv").config();

const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME;

const getExtensionFromMimeType = (mimeType) => {
  const map = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };
  return map[mimeType] || "bin";
};

const uploadImageToS3 = async (buffer, mimeType, keyPrefix = "bios") => {
  const extension = getExtensionFromMimeType(mimeType);
  const key = `${keyPrefix}/${uuidv4()}.${extension}`;

  await s3Client.send(
    new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      Body: buffer,
      ContentType: mimeType,
    }),
  );

  const imageUrl = `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;

  return { imageUrl, imageKey: key };
};

const deleteImageFromS3 = async (key) => {
  if (!key) return;

  await s3Client.send(
    new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    }),
  );
};

module.exports = { uploadImageToS3, deleteImageFromS3 };
```

</details>

## 4. Multer middleware — `src/middleware/upload.js`
- Configure `multer.memoryStorage()` (avoid writing to local disk, since this will run in a container/ephemeral environment).
- Restrict `fileFilter` to image mime types (`image/jpeg`, `image/png`, `image/webp`) and a reasonable `limits.fileSize` (e.g. 5MB).
- Export as `uploadSingleImage = multer({...}).single("image")` to use as route middleware.

<details>
<summary>Reference code</summary>

```javascript
// src/middleware/upload.js
const multer = require("multer");

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    return cb(new Error("Only JPEG, PNG, and WEBP images are allowed"));
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
});

const uploadSingleImage = upload.single("image");

module.exports = { uploadSingleImage };
```

</details>

## 5. Update [BioService.js](src/services/BioService.js)
- `insertBio(userData, imageFile)`:
  - If `imageFile` present, call `uploadImageToS3` first, get back `imageUrl`, then `Bio.create({ ...userData, imageUrl })`.
- `updateBioById(bioId, updates, imageFile)`:
  - If a new `imageFile` is provided: look up the existing bio first to get its current `imageUrl`/S3 key, upload the new image, delete the old S3 object (best-effort, non-blocking), then set `updates.imageUrl` to the new URL before calling `findOneAndUpdate`.
- `deleteBioById(bioId)`:
  - Fetch the bio first to get its `imageUrl`/key, delete the object from S3, then delete the Mongo document. Wrap S3 deletion in try/catch so a missing/already-deleted S3 object doesn't block document deletion.

<details>
<summary>Reference code</summary>

```javascript
// src/services/BioService.js
const Bio = require("../models/bio");
const { uploadImageToS3, deleteImageFromS3 } = require("../util/s3");

const insertBio = async (userData, imageFile) => {
  let imageUrl;
  let imageKey;

  if (imageFile) {
    const uploadResult = await uploadImageToS3(imageFile.buffer, imageFile.mimetype, "bios");
    imageUrl = uploadResult.imageUrl;
    imageKey = uploadResult.imageKey;
  }

  const newBio = await Bio.create({ ...userData, imageUrl, imageKey });

  return newBio._doc;
};

// ...existing getBiosBySeason unchanged...

const updateBioById = async (bioId, updates, imageFile) => {
  const finalUpdates = { ...updates };

  if (imageFile) {
    const existingBio = await Bio.findById(bioId);
    const uploadResult = await uploadImageToS3(imageFile.buffer, imageFile.mimetype, "bios");

    finalUpdates.imageUrl = uploadResult.imageUrl;
    finalUpdates.imageKey = uploadResult.imageKey;

    if (existingBio?.imageKey) {
      try {
        await deleteImageFromS3(existingBio.imageKey);
      } catch (error) {
        console.error("Failed to delete old bio image from S3:", error);
      }
    }
  }

  const updatedBio = await Bio.findOneAndUpdate(
    { _id: bioId },
    { $set: finalUpdates },
    { new: true },
  );

  return updatedBio;
};

const deleteBioById = async (bioId) => {
  const existingBio = await Bio.findById(bioId);

  if (existingBio?.imageKey) {
    try {
      await deleteImageFromS3(existingBio.imageKey);
    } catch (error) {
      console.error("Failed to delete bio image from S3:", error);
    }
  }

  const deletedBio = await Bio.findOneAndDelete({ _id: bioId });

  return deletedBio;
};

module.exports = { insertBio, getBiosBySeason, updateBioById, deleteBioById };
```

</details>

## 6. Update [BioController.js](src/api/BioController.js)
- `createBio`: read `req.file` (populated by multer) instead of assuming no file; pass it to `insertBio`.
- `updateBio`: read `req.file` similarly; pass to `updateBioById`.
- `deleteBio`: unchanged signature, but relies on the service-layer S3 cleanup.

<details>
<summary>Reference code</summary>

```javascript
// src/api/BioController.js
const createBio = async (req, res) => {
  try {
    const userData = req.body;
    const imageFile = req.file;
    const newBio = await insertBio(userData, imageFile);

    return newBio;
  } catch (error) {
    console.error("Error creating bio:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const updateBio = async (req, res) => {
  const bioId = req.params.id;
  const updates = req.body;
  const imageFile = req.file;

  const updatedBio = await updateBioById(bioId, updates, imageFile);
  return updatedBio;
};
```

</details>

## 7. Update [BioRouter.js](src/routes/BioRouter.js)
- Insert `uploadSingleImage` middleware before `requireAuthMiddleware` (or after — order doesn't matter functionally, but auth should probably run first to fail fast before accepting a large file upload) on `POST /` and `PATCH /:id`.
- Keep existing `name`/`copy` validation; optionally add validation requiring `req.file` on create if images should be mandatory (matches current `imageUrl: required: true` in the schema), returning 400 if missing.

<details>
<summary>Reference code</summary>

```javascript
// src/routes/BioRouter.js
const { uploadSingleImage } = require("../middleware/upload");

BioRouter.post("/", requireAuthMiddleware, uploadSingleImage, async (req, res) => {
  const { name, copy } = req.body;
  if (!name || !copy) {
    return res.status(400).json({ error: "Name and copy are required" });
  }
  if (!req.file) {
    return res.status(400).json({ error: "An image file is required" });
  }
  const bio = await createBio(req, res);
  res.status(201).json({ ...bio });
});

BioRouter.patch("/:id", requireAuthMiddleware, uploadSingleImage, async (req, res) => {
  try {
    const updatedBio = await updateBio(req, res);
    res.status(200).json(updatedBio);
  } catch (error) {
    console.error("Error in BioRouter PATCH `/:id` :", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
```

</details>

## 8. Model considerations ([bio.js](src/models/bio.js))
- Keep `imageUrl` as the public/CDN URL for serving.
- Optionally add an `imageKey` field (the raw S3 object key) so deletion/replacement doesn't require re-parsing the URL — cleaner and less brittle than deriving the key from the URL string.

<details>
<summary>Reference code</summary>

```javascript
// src/models/bio.js
const bioSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    copy: { type: String, required: true },
    season: { type: String, required: true },
    imageUrl: { type: String, required: true },
    imageKey: { type: String }, // raw S3 object key, used for deletion/replacement
  },
  { timestamps: true },
);
```

</details>

## 9. Testing updates (matching established test conventions)
- Mock `@aws-sdk/client-s3` client and the `src/util/s3.js` module in `BioService.test.js` and `BioController.test.js`.
- Add new test cases: successful upload + bio creation, update replacing an existing image (asserting old key deletion called), delete removing the S3 object, and upload failure handling (502/500 response, no orphaned DB writes).
- For the router integration test, mock `multer`'s behavior isn't practical to mock directly — instead keep `BioController` mocked as before and just confirm routes still 401 without auth; add a dedicated lower-level test for the multer middleware config (file type/size rejection) if desired.

<details>
<summary>Reference code</summary>

```javascript
// src/services/__tests__/BioService.test.js (additions)
jest.mock("../../util/s3");

const { uploadImageToS3, deleteImageFromS3 } = require("../../util/s3");

describe("BioService.insertBio with image upload", () => {
  it("insertBio: uploads the image to S3 and stores the returned URL/key on the bio", async () => {
    const userData = { name: "Angie Nixon", copy: "lorem ipsum", season: "2" };
    const imageFile = { buffer: Buffer.from("fake"), mimetype: "image/png" };
    uploadImageToS3.mockResolvedValue({
      imageUrl: "https://bucket.s3.amazonaws.com/bios/abc.png",
      imageKey: "bios/abc.png",
    });
    const createdDoc = {
      _doc: { ...userData, imageUrl: "https://bucket.s3.amazonaws.com/bios/abc.png" },
    };
    Bio.create = jest.fn().mockResolvedValue(createdDoc);

    await insertBio(userData, imageFile);

    expect(uploadImageToS3).toHaveBeenCalledWith(imageFile.buffer, imageFile.mimetype, "bios");
    expect(Bio.create).toHaveBeenCalledWith(
      expect.objectContaining({ imageUrl: expect.any(String), imageKey: "bios/abc.png" }),
    );
  });
});

describe("BioService.updateBioById replacing an image", () => {
  it("updateBioById: deletes the old S3 object when a new image is uploaded", async () => {
    Bio.findById = jest.fn().mockResolvedValue({ imageKey: "bios/old.png" });
    uploadImageToS3.mockResolvedValue({
      imageUrl: "https://bucket.s3.amazonaws.com/bios/new.png",
      imageKey: "bios/new.png",
    });
    Bio.findOneAndUpdate = jest.fn().mockResolvedValue({ imageKey: "bios/new.png" });

    await updateBioById("bio-id-123", { name: "x" }, {
      buffer: Buffer.from("fake"),
      mimetype: "image/png",
    });

    expect(deleteImageFromS3).toHaveBeenCalledWith("bios/old.png");
  });
});
```

</details>

## 10. Error handling & cleanup edge cases
- If S3 upload succeeds but the Mongo write fails, the uploaded object becomes orphaned — acceptable for now, but could add a best-effort rollback (`deleteImageFromS3`) in the catch block of `insertBio`.
- Consider a scheduled/manual cleanup script later for orphaned S3 objects, out of scope for initial implementation.

<details>
<summary>Reference code</summary>

```javascript
// src/services/BioService.js (rollback on failed DB write)
const insertBio = async (userData, imageFile) => {
  let imageUrl;
  let imageKey;

  if (imageFile) {
    const uploadResult = await uploadImageToS3(imageFile.buffer, imageFile.mimetype, "bios");
    imageUrl = uploadResult.imageUrl;
    imageKey = uploadResult.imageKey;
  }

  try {
    const newBio = await Bio.create({ ...userData, imageUrl, imageKey });
    return newBio._doc;
  } catch (error) {
    if (imageKey) {
      await deleteImageFromS3(imageKey).catch(() => {});
    }
    throw error;
  }
};
```

</details>

## 11. Optional follow-ups (not required for MVP)
- CloudFront distribution in front of the bucket for caching/CDN.
- Presigned URLs for direct browser-to-S3 uploads (skips proxying large files through your API) — bigger architectural change, worth considering if bios have large/numerous images.
- Image resizing/thumbnailing (e.g. via `sharp`) before upload.

<details>
<summary>Reference code (presigned upload URL, for future direct-to-S3 uploads)</summary>

```javascript
// src/util/s3.js (optional addition)
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

const getPresignedUploadUrl = async (key, mimeType) => {
  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    ContentType: mimeType,
  });
  return getSignedUrl(s3Client, command, { expiresIn: 300 }); // 5 minutes
};

module.exports = { uploadImageToS3, deleteImageFromS3, getPresignedUploadUrl };
```

</details>

