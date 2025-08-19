import { PrismaClient } from "../../generated/prisma/index.js";
import { generateToken } from "../utils/generateToken.js";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

export const listStoresForUser = async (req, res) => {
  const userId = req.user.id; // from JWT via middleware

  try {
    const stores = await prisma.store.findMany({
      include: {
        ratings: true,
      },
    });

    const result = stores.map((store) => {
      const allRatings = store.ratings.map((r) => r.score);
      const overallAvgRating =
        allRatings.length > 0
          ? allRatings.reduce((a, b) => a + b) / allRatings.length
          : null;

      const userRating = store.ratings.find((r) => r.userId === userId);

      return {
        id: store.id,
        name: store.name,
        address: store.address,
        overallAvgRating,
        userSubmittedRating: userRating ? userRating.score : null,
      };
    });

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

export const SignUp = async (req, res) => {
    const{name, email, password, address} = req.body;

    try{
        if(!name || !email || !password || !address){
            res.status(400).json({"message": "Missing Required Feilds"});
        }
        const existing = await prisma.user.findUnique({where :{email}});
        if(existing){
            res.status(400).json({"message": "User already Exists"});
        }
        const hashed_password = await bcrypt.hash(password, 10);
        const new_user = await prisma.user.create({
            data:{
                name,
                email,
                password: hashed_password,
                address,
                role: "normal"
            }
        })

        const token = await generateToken(new_user);

        return res.status(201).json({
            "message": "SignUp successful",
            token,
            user:{
                id: new_user.id,
                name: new_user.name,
                email: new_user.email,
                role: new_user.role
            }
        })
    }
    catch(err){
        console.log(err);
        return res.status(500).json({"Message": "Internal Server Error"})
    }
}

export const updatePassword = async(req,res) => {
    const user_id = req.user.id;
    const {oldPassword, newPassword} = req.body;
    if(!oldPassword || !newPassword){
        return res.status(400).json({message: "Both old and new password required!"})
    }
    try{
        const user = await prisma.user.findUnique({where: {id: user_id}});
        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if(!isMatch){
            return res.status(400).json({message: "Old password is Incorrect!"});
        }

        const hashed_password = await bcrypt.hash(newPassword, 10);
        await prisma.user.update({
            where: {id: user_id},
            data:{
                password: hashed_password
            }
        })

        res.status(200).json({message: "Password Updated Successfully"});
    }
    catch(err){
        console.log(err);
        res.status(500).json({message: "Internal Server Error!"});
    }
}

export const updateInsertRating = async(req, res) => {
    const userId = req.user.id;
    const storeId = parseInt(req.params.storeId);
    const score = parseInt(req.body.score);

    if(!score || score < 1 || score > 5){
        return res.status(400).json({message: "Invalid Score"})
    }

    try {
        const existing = await prisma.rating.findFirst({
            where: {userId, storeId},
        });
        if(existing){
            await prisma.rating.update({
                where: {id: existing.id},
                data: { score }
            })
            return res.status(200).json({message: "Ratings updated!"})
        }

        await prisma.rating.create({
            data: {userId, storeId, score}
        })
        return res.status(200).json({message: "Ratings created!"})
    } catch (err) {
        console.log(err);
        return res.status(500).json({message: "Server Error"})
    }
}