
import bcrypt from "bcryptjs";
import prisma from "../lib/prisma";

async function createSubAdmin() {
    const name = "Blog Manager";
    const email = "blogmanager@gmail.com";
    const password = "skyflyBlog@dms";

    const existingUser = await prisma.user.findUnique({
        where: { email },
    });

    if (existingUser) {
        throw new Error(`A user with email ${email} already exists`);
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const subAdmin = await prisma.user.create({
        data: {
            name,
            email,
            password: hashedPassword,
            role: "SUBADMIN",
        },
    });

    console.log("SUBADMIN created successfully:", {
        id: subAdmin.id,
        name: subAdmin.name,
        email: subAdmin.email,
        role: subAdmin.role,
    });
}

createSubAdmin()
    .catch((error) => {
        console.error("Error creating SUBADMIN:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
