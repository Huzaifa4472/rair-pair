// Local-disk uploads for now — swap the multer storage engine in
// routes/upload.routes.js for an S3 (or other object storage) driver when
// that's wired up, and this handler's response shape won't need to change.

export function handleUpload(req, res) {
  if (!req.file) {
    res.status(400);
    throw new Error("No file uploaded");
  }

  res.status(201).json({
    url: `/uploads/${req.file.filename}`,
    originalName: req.file.originalname,
    size: req.file.size,
    mimeType: req.file.mimetype,
  });
}
