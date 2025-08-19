import express from "express"
import { getOwnerStoreDetails, updatePassword } from "../controllers/owner.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";

const router = express.Router();

router.patch("/owner/update-password", verifyToken ,updatePassword);

router.get("/owner/get-owner-store-details", verifyToken, getOwnerStoreDetails);

export default router;