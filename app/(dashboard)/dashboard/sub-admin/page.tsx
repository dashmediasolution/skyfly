
'use client'

import { useEffect, useState } from "react"
import SubAdminForm, { type SubAdminFormValues } from "./SubAdminForm"

import {
    GetAllSubAdmins,
    GetSubAdminById,
    CreateSubAdmin,
    UpdateSubAdmin,
    DeleteSubAdmin,
} from "@/app/actions/subAdmin"

import {
    Users,
    UserPlus,
    ShieldCheck,
    Shield,
    Search,
    Pencil,
    Trash2,
    Loader2,
    UserRound,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"

type SubAdmin = {
    id: string
    name: string | null
    email: string
    role: string
    permissions: string[]
}

const defaultValues: SubAdminFormValues = {
    name: "",
    email: "",
    password: "",
    permissions: [],
}

export default function SubAdmin() {
    const [subAdmins, setSubAdmins] = useState<SubAdmin[]>([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState("")

    const [values, setValues] = useState<SubAdminFormValues | null>(null)
    const [editOpen, setEditOpen] = useState(false)
    const [editLoading, setEditLoading] = useState(false)

    const fetchData = async () => {
        try {
            setLoading(true)

            const res = await GetAllSubAdmins()

            if (res.success) {
                setSubAdmins(res.data ?? [])
            } else {
                console.error(res.msg)
            }
        } catch (error) {
            console.error("Failed to fetch SubAdmins:", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    const onSubmit = async (formData: SubAdminFormValues) => {
        try {
            let res

            if (formData.id) {
                res = await UpdateSubAdmin(formData.id, {
                    name: formData.name,
                    email: formData.email,
                    password: formData.password,
                    permissions: formData.permissions,
                })
            } else {
                res = await CreateSubAdmin(formData)
            }

            if (res.success) {
                await fetchData()

                if (formData.id) {
                    setEditOpen(false)
                    setValues(null)
                }
            } else {
                console.error(res.msg)
            }
        } catch (error) {
            console.error("Failed to save SubAdmin:", error)
        }
    }

    const deleteHandler = async (id: string) => {
        try {
            const res = await DeleteSubAdmin(id)

            if (res.success) {
                await fetchData()
            } else {
                console.error(res.msg)
            }
        } catch (error) {
            console.error("Failed to delete SubAdmin:", error)
        }
    }

    const fetchEditData = async (id: string) => {
        try {
            setEditLoading(true)
            setValues(null)
            setEditOpen(true)

            const res = await GetSubAdminById(id)

            if (res.success && res.data) {
                setValues({
                    id: res.data.id,
                    name: res.data.name ?? "",
                    email: res.data.email,
                    password: "",
                    permissions: res.data.permissions ?? [],
                })
            } else {
                console.error(res.msg)
                setEditOpen(false)
            }
        } catch (error) {
            console.error("Failed to fetch SubAdmin:", error)
            setEditOpen(false)
        } finally {
            setEditLoading(false)
        }
    }

    const filteredAdmins = subAdmins.filter((admin) => {
        const query = search.toLowerCase()

        return (
            (admin.name ?? "").toLowerCase().includes(query) ||
            admin.email.toLowerCase().includes(query) ||
            admin.role.toLowerCase().includes(query) ||
            admin.permissions.some((permission) =>
                permission.toLowerCase().includes(query)
            )
        )
    })

    const totalPermissions = new Set(
        subAdmins.flatMap((admin) => admin.permissions ?? [])
    ).size

    const getInitials = (name: string | null) => {
        if (!name) return "SA"

        return name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((word) => word[0])
            .join("")
            .toUpperCase()
    }

    return (
        <div className="min-h-screen bg-[#f8fafc] px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl space-y-6">

                {/* Page Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-1 flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-[#005049]" />
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#005049]">
                                Administration
                            </p>
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                            Sub Admin Management
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Manage team members and control their access permissions.
                        </p>
                    </div>

                    <Badge className="w-fit gap-1.5 rounded-full border border-[#005049]/15 bg-[#005049]/5 px-3 py-1.5 text-[#005049] hover:bg-[#005049]/5">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Admin Control Panel
                    </Badge>
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#005049]/10 text-[#005049]">
                            <Users className="h-5 w-5" />
                        </div>

                        <div>
                            <p className="text-sm text-slate-500">Total Sub Admins</p>
                            <p className="text-2xl font-bold text-slate-900">
                                {subAdmins.length}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <Shield className="h-5 w-5" />
                        </div>

                        <div>
                            <p className="text-sm text-slate-500">Access Areas</p>
                            <p className="text-2xl font-bold text-slate-900">
                                {totalPermissions}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                            <ShieldCheck className="h-5 w-5" />
                        </div>

                        <div>
                            <p className="text-sm text-slate-500">Assigned Access</p>
                            <p className="text-2xl font-bold text-slate-900">
                                {subAdmins.reduce(
                                    (total, admin) => total + (admin.permissions?.length ?? 0),
                                    0
                                )}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Create SubAdmin */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#005049]/10 text-[#005049]">
                            <UserPlus className="h-4 w-4" />
                        </div>

                        <div>
                            <h2 className="text-sm font-semibold text-slate-900">
                                Create Sub Admin
                            </h2>
                            <p className="text-xs text-slate-500">
                                Add a new team member and assign permissions.
                            </p>
                        </div>
                    </div>

                    <div className="p-5">
                        <SubAdminForm
                            defaultValues={defaultValues}
                            onSubmit={onSubmit}
                        />
                    </div>
                </section>

                {/* SubAdmin Table */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-base font-semibold text-slate-900">
                                    Team Members
                                </h2>

                                <Badge variant="secondary" className="rounded-full px-2">
                                    {subAdmins.length}
                                </Badge>
                            </div>

                            <p className="mt-1 text-xs text-slate-500">
                                View and manage all registered Sub Admin accounts.
                            </p>
                        </div>

                        <div className="relative w-full sm:max-w-xs">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search members..."
                                className="h-9 pl-9 text-sm"
                            />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-slate-50/80 hover:bg-slate-50/80">
                                    <TableHead className="pl-5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        Member
                                    </TableHead>
                                    <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        Role
                                    </TableHead>
                                    <TableHead className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        Permissions
                                    </TableHead>
                                    <TableHead className="text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="h-32 text-center">
                                            <div className="flex items-center justify-center gap-2 text-sm text-slate-500">
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                                Loading team members...
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : filteredAdmins.length > 0 ? (
                                    filteredAdmins.map((admin) => (
                                        <TableRow key={admin.id} className="group">
                                            <TableCell className="py-4 pl-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#005049]/10 text-sm font-bold text-[#005049]">
                                                        {getInitials(admin.name)}
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-semibold text-slate-900">
                                                            {admin.name || "Unnamed User"}
                                                        </p>
                                                        <p className="truncate text-xs text-slate-500">
                                                            {admin.email}
                                                        </p>
                                                    </div>
                                                </div>
                                            </TableCell>

                                            <TableCell>
                                                <Badge
                                                    variant="outline"
                                                    className="rounded-full border-[#005049]/20 bg-[#005049]/5 text-[#005049]"
                                                >
                                                    <ShieldCheck className="mr-1 h-3 w-3" />
                                                    {admin.role}
                                                </Badge>
                                            </TableCell>

                                            <TableCell>
                                                <div className="flex max-w-md flex-wrap gap-1.5">
                                                    {admin.permissions?.length > 0 ? (
                                                        admin.permissions.map((permission) => (
                                                            <Badge
                                                                key={permission}
                                                                variant="secondary"
                                                                className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
                                                            >
                                                                {permission}
                                                            </Badge>
                                                        ))
                                                    ) : (
                                                        <span className="text-xs text-slate-400">
                                                            No permissions assigned
                                                        </span>
                                                    )}
                                                </div>
                                            </TableCell>

                                            <TableCell>
                                                <div className="flex items-center justify-end gap-2 pr-2">
                                                    <Button
                                                        size="icon"
                                                        variant="outline"
                                                        aria-label="Edit Sub Admin"
                                                        onClick={() => fetchEditData(admin.id)}
                                                        className="h-8 w-8 border-slate-200 text-slate-500 hover:border-[#005049] hover:bg-[#005049]/5 hover:text-[#005049]"
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" />
                                                    </Button>

                                                    <AlertDialog>
                                                        <AlertDialogTrigger
                                                            aria-label="Delete Sub Admin"
                                                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                        </AlertDialogTrigger>

                                                        <AlertDialogContent>
                                                            <AlertDialogHeader>
                                                                <AlertDialogTitle>
                                                                    Delete Sub Admin?
                                                                </AlertDialogTitle>

                                                                <AlertDialogDescription>
                                                                    Are you sure you want to delete{" "}
                                                                    <span className="font-semibold text-slate-900">
                                                                        {admin.name || admin.email}
                                                                    </span>
                                                                    ? This action cannot be undone.
                                                                </AlertDialogDescription>
                                                            </AlertDialogHeader>

                                                            <AlertDialogFooter>
                                                                <AlertDialogCancel>
                                                                    Cancel
                                                                </AlertDialogCancel>

                                                                <AlertDialogAction
                                                                    onClick={() => deleteHandler(admin.id)}
                                                                    className="bg-red-600 text-white hover:bg-red-700"
                                                                >
                                                                    Delete Account
                                                                </AlertDialogAction>
                                                            </AlertDialogFooter>
                                                        </AlertDialogContent>
                                                    </AlertDialog>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={4} className="h-36 text-center">
                                            <div className="flex flex-col items-center justify-center">
                                                <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-slate-100">
                                                    <UserRound className="h-5 w-5 text-slate-400" />
                                                </div>

                                                <p className="text-sm font-medium text-slate-700">
                                                    {search ? "No matching members" : "No Sub Admins found"}
                                                </p>

                                                <p className="mt-1 text-xs text-slate-400">
                                                    {search
                                                        ? "Try searching with a different name or email."
                                                        : "Create your first Sub Admin to get started."}
                                                </p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {!loading && filteredAdmins.length > 0 && (
                        <div className="border-t border-slate-100 px-5 py-3">
                            <p className="text-xs text-slate-500">
                                Showing {filteredAdmins.length} of {subAdmins.length} members
                            </p>
                        </div>
                    )}
                </section>
            </div>

            {/* Edit Dialog */}
            <Dialog
                open={editOpen}
                onOpenChange={(open) => {
                    setEditOpen(open)
                    if (!open) setValues(null)
                }}
            >
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Pencil className="h-4 w-4 text-[#005049]" />
                            Edit Sub Admin
                        </DialogTitle>
                    </DialogHeader>

                    {editLoading ? (
                        <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Loading Sub Admin...
                        </div>
                    ) : values ? (
                        <SubAdminForm
                            key={values.id}
                            defaultValues={values}
                            onSubmit={onSubmit}
                        />
                    ) : null}
                </DialogContent>
            </Dialog>
        </div>
    )
}
