require("dotenv").config();

const bcrypt = require("bcryptjs");
const prisma = require("./lib/prisma");

async function createOrResetAdmin() {
  const username = "admin";
  const password = "Admin@12345";

  try {
    const passwordHash = await bcrypt.hash(password, 12);

    const existingUser = await prisma.user.findUnique({
      where: {
        username,
      },
    });

    if (existingUser) {
      const user = await prisma.user.upsert({
  where: {
    username,
  },
  update: {
    passwordHash,
  },
  create: {
    username,
    passwordHash,
  },
});
      console.log("Admin password reset successfully.");
      console.log("Username:", user.username);
      console.log("Password:", password);
    } else {
      const user = await prisma.user.create({
        data: {
          username,
          passwordHash,
        },
      });

      console.log("Admin user created successfully.");
      console.log("Username:", user.username);
      console.log("Password:", password);
    }
  } catch (error) {
    console.error("Failed to create/reset admin:", error);
  } finally {
    await prisma.$disconnect();
  }
}

createOrResetAdmin();
