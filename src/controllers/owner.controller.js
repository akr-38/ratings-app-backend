import { PrismaClient } from "../../generated/prisma/index.js";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

export const updatePassword = async(req, res) => {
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

export const getOwnerStoreDetails = async(req, res)=>{
    const ownerId = req.user.id;
    
    try {
        const stores = await prisma.store.findMany({
            where:{userId: ownerId},
            include:{
                ratings:{
                    include:{
                        user: true
                    }
                }
            }
        });

        const result = stores.map((store) => {
            const allScores = store.ratings.map((rating) => rating.score);
            const avg = allScores.length ? allScores.reduce((a,b) => a+b)/allScores.length : null;
            return {
                storeId: store.Id,
                storeName: store.name,
                address: store.address,
                averageRating: avg,
                ratedByUsers: store.ratings.map((r) =>({
                    userId: r.userId,
                    userName: r.user.name,
                    score: r.score
                })),
            };
        });

        return res.status(200).json({result});
    } catch (err) {
        console.log(err);
        res.status(500).json({message: "Server Error"});
    }
}