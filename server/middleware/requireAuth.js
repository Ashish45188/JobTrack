import { verifyAccessToken } from "../config/auth.js";

export function requireAuth(request, response, next) {
  const authorization = request.get("authorization");
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length).trim()
    : "";

  if (!token) {
    return response.status(401).json({
      success: false,
      message: "Authentication required.",
    });
  }

  try {
    const payload = verifyAccessToken(token);
    if (typeof payload !== "object" || typeof payload.sub !== "string") {
      return response.status(401).json({
        success: false,
        message: "Invalid or expired session.",
      });
    }

    request.userId = payload.sub;
    return next();
  } catch (error) {
    if (error?.statusCode === 500) {
      return next(error);
    }

    return response.status(401).json({
      success: false,
      message: "Invalid or expired session.",
    });
  }
}
