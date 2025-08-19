import express from "express";
import { addUser, addStore, getDashboardDetails ,getAllUsers, getAllStores} from "../controllers/admin.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";
import {check_admin} from "../middleware/check_admin.middleware.js"

const router = express.Router();

router.post("/admin/add-user",verifyToken, check_admin, addUser);

router.post("/admin/add-store",verifyToken, check_admin,addStore);

router.get("/admin/get-dashboard-details", verifyToken, check_admin, getDashboardDetails);

router.get("/admin/get-all-users", verifyToken, check_admin, getAllUsers);

router.get("/admin/get-all-stores", verifyToken, check_admin, getAllStores);

export default router;
