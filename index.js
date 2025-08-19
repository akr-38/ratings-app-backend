import express from "express";
import pkg from "pg";
import dotenv from "dotenv";
import loginRoute from "./src/routes/login.route.js";
import adminRoutes from "./src/routes/admin.route.js";
import userRoutes from "./src/routes/user.route.js";
import ownerRoutes from "./src/routes/owner.route.js"
import cors from "cors"

dotenv.config();

const { Pool } = pkg;
const app = express();
const port = process.env.PORT || 3000;

const allowedOrigin = process.env.FRONTEND_URL;

app.use(cors({
  origin: allowedOrigin
}));

app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});


app.get("/", async (req, res) => {
  try {
    const client = await pool.connect();
    await client.query("SELECT NOW()");
    client.release();
    res.send("Backend is running and connected to the database ");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error connecting to database ");
  }
});

app.use("/", loginRoute)
app.use("/", adminRoutes)
app.use("/", userRoutes)
app.use("/", ownerRoutes)

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
