import express from "express"
import { verifyToken } from "../middleware/auth.middleware.js";
import { listStoresForUser, SignUp, updateInsertRating, updatePassword } from "../controllers/user.controller.js";

const router = express.Router();

router.get("/user/list-stores-for-user", verifyToken, listStoresForUser);

router.post("/user/signup", SignUp);

router.patch("/user/update-password", verifyToken, updatePassword);

router.post("/user/rate/:storeId", verifyToken, updateInsertRating);

export default router;
