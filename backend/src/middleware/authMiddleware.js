
import jwt from "jsonwebtoken";

export function protect(req, res, next) {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Please log in first."
    });
  }

  const token = authorization.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = {
      ...decoded,
      shopId: decoded.shopId || decoded.userId
    };

    next();
  } catch {
    return res.status(401).json({
      message: "Invalid or expired session. Please log in again."
    });
  }
}
