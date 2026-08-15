export function sendSuccess(res, data = null, message = "OK", statusCode = 200) {
  res.status(statusCode).json({ status: "success", message, data });
}
