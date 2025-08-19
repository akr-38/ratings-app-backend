import jwt from "jsonwebtoken";

export function generateToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role, name:user.name, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "2d" }
  );
}
