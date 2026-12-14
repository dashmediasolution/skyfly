
"use server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";



export async function CreateSubAdmin(data: any) {
    const { name, email, password, permissions } = data;
    try {
        console.log(data)
        if (!name || !email || !password || !permissions?.length) {
            return {
                success: false,
                msg: "All fields are required."
            }
        }
        const existingUser = await prisma.user.findUnique({
            where: { email }
        });
        if (existingUser) {
            return {
                success: false,
                msg: "Email is already exist."
            }
        }
        const pass = await bcrypt.hash(password, 10)
        const user = await prisma.user.create({
            data: {
                ...data,
                password: pass,
                role: "SUBADMIN"
            }
        })
        return {
            success: true,
            msg: "Sub Admin created successfully.",
            body: user.id
        }
    }
    catch (error: any) {
        console.error(error)
        return {
            success: false,
            msg: error.message
        }
    }
}

export async function DeleteSubAdmin(id: string) {
    try {
        if (!id) {
            return {
                success: false,
                msg: "Sub-Admin's ID is required,"
            }
        }
        const existingUser = await prisma.user.findUnique({ where: { id } })
        {
            if (!existingUser) {
                return {
                    success: false,
                    msg: "User not exist."
                }
            }
        }
        const user = await prisma.user.delete({ where: { id } })
        return {
            success: true,
            msg: "User deleted successfully.",
            body: user.id
        }
    }
    catch (error: any) {
        return {
            success: false,
            msg: error.message
        }
    }
}


export async function UpdateSubAdmin(id: string, data: any) {
    try {
        if (!id) {
            return {
                success: false,
                msg: "Sub-Admin ID is required.",
            };
        }

        const existingUser = await prisma.user.findUnique({
            where: { id },
        });

        if (!existingUser) {
            return {
                success: false,
                msg: "User does not exist.",
            };
        }

        const { name, email, password, permissions } = data;

        const updateData: any = {
            name,
            email,
            permissions,
        };

        // Only update password if a new password is provided
        if (password?.trim()) {
            updateData.password = await bcrypt.hash(password, 10);
        }

        const user = await prisma.user.update({
            where: { id },
            data: updateData,
        });

        return {
            success: true,
            msg: "User updated successfully.",
            body: user.id,
        };
    } catch (error: any) {
        console.error("UPDATE SUBADMIN ERROR:", error);

        return {
            success: false,
            msg: error.message,
        };
    }
}


export async function GetAllSubAdmins() {
    try {
        const subadmins = await prisma.user.findMany({
            where: { role: "SUBADMIN" },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                permissions: true
            }
        })
        return {
            success: true,
            msg: "SudAdmins fetched sucecssfully.",
            data: subadmins
        }
    }
    catch (error: any) {
        return {
            success: false,
            msg: error.message,
        }
    }
}

export async function GetSubAdminById(id: string) {
    try {
        if (!id) {
            return {
                success: false,
                msg: "Sub-Admin's ID is required.,"
            }
        }
        const existingUser = await prisma.user.findUnique({ where: {  id } })
        {
            if (!existingUser) {
                return {
                    success: false,
                    msg: "User not exist."
                }
            }
        }
        const subadmin = await prisma.user.findUnique({where:{id}});
        return {
            success:true,
            msg:"Sub Admin fetched succesfully.",
            data:subadmin
        }
    }
    catch (error: any) {
        return {
            success: false,
            msg: error.message
        }
    }
}