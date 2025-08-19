import { PrismaClient } from "../../generated/prisma/index.js";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

export const addUser = async (req, res) => {
  try {
    //console.log(req.body)
    const { name, email, password, role, address } = req.body;

    if (!name || !email || !password || !role) {
      console.log(name, email, password, role)
      return res.status(400).json({ message: "Missing fields" });
    }

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const createdUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashed,
        role,
        address,
      },
    });

    res.status(201).json({
      message: "User created successfully",
      user: {
        id: createdUser.id,
        name: createdUser.name,
        email: createdUser.email,
        role: createdUser.role,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};


export const addStore = async (req, res) => {
  try {
    const { name, address, userId } = req.body;
    const ownerId = parseInt(userId);  // convert incoming id

    if (!name || !address || !ownerId) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const owner = await prisma.user.findUnique({ where: { id: ownerId } });
    if (!owner || owner.role !== "store_owner") {
      return res.status(400).json({ message: "Invalid store owner ID" });
    }

    const existingStore = await prisma.store.findFirst({ where: { name } });
    if (existingStore) {
      return res.status(400).json({ message: "Store with this name already exists" });
    }

    const createdStore = await prisma.store.create({
      data: {
        name,
        address,
        userId: ownerId,
      },
    });

    res.status(201).json({
      message: "Store created successfully",
      store: createdStore,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};


export const getDashboardDetails = async (req, res) => {
  try {
    // Get counts in parallel
    const [userCount, storeCount, ratingCount] = await Promise.all([
      prisma.user.count(),
      prisma.store.count(),
      prisma.rating.count(),
    ]);

    res.status(200).json({
      users: userCount,
      stores: storeCount,
      ratings: ratingCount,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        address: true,
      },
      orderBy: { id: "asc" },
    });

    // raw SQL to get avg score per store_owner
    const ownersAvg = await prisma.$queryRaw`
      SELECT "Store"."userId" as ownerId, AVG("Rating"."score") as avgScore
      FROM "Rating"
      JOIN "Store" ON "Store"."id" = "Rating"."storeId"
      GROUP BY "Store"."userId"
    `;

    res.status(200).json({
      users,
      ownersAvg,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};



export const getAllStores = async (req, res) => {
  try {
    // 1️⃣ Fetch all stores with owner info
    const stores = await prisma.store.findMany({
      select: {
        id: true,
        name: true,
        address: true,
        userId: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { id: "asc" },
    });

    // 2️⃣ Get average ratings per store using groupBy
    const ratingsAvg = await prisma.rating.groupBy({
      by: ["storeId"],
      _avg: { score: true },
    });

    // 3️⃣ Merge averages into stores
    const storesWithAvgRating = stores.map((store) => {
      const ratingData = ratingsAvg.find((r) => r.storeId === store.id);
      return {
        ...store,
        averageRating: Math.floor(ratingData?._avg?.score) ?? null,
      };
    });

    res.status(200).json({ stores: storesWithAvgRating });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

