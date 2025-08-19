import { PrismaClient } from "../../generated/prisma/index.js";
import bcrypt from "bcrypt";
import { generateToken } from "../utils/generateToken.js";

const prisma = new PrismaClient();

export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(400).json({ message: "The Username does not exists!" });

    const validPass = await bcrypt.compare(password, user.password);
    if (!validPass) return res.status(400).json({ message: "Incorrect Password!" });

    console.log(user)

    const token = generateToken(user);
    res.json({ message: "Login Successful",token, user:{ id: user.id, name: user.name, email: user.email, role: user.role}});
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
