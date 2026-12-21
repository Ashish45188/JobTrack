import jwt from "jsonwebtoken";

const TOKEN_LIFETIME = "7d";

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    const error = new Error("JWT_SECRET must contain at least 32 characters.");
    error.statusCode = 500;
    throw error;
  }

  return secret;
}

export function createAccessToken(userId) {
  return jwt.sign({ sub: userId.toString() }, getJwtSecret(), {
    expiresIn: TOKEN_LIFETIME,
  });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, getJwtSecret());
}
