import { v2 as cloudinary } from "cloudinary";

// cloudinary.config() just stores these values — it doesn't validate or make
// a network call, so a missing env var here won't crash the server at import
// time. Uploads will fail with a clear auth error instead, only if attempted.
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export default cloudinary;
