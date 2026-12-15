"use client"

import {
    useForm,
    Controller,
    type SubmitHandler,
} from "react-hook-form"
import { Badge } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Checkbox } from "@/components/ui/checkbox"

import {
    Field,
    FieldLabel,
    FieldContent,
} from "@/components/ui/field"
import {
  
    useComboboxAnchor,
} from "@/components/ui/combobox"

export type SubAdminFormValues = {
    id?: string
    name: string
    email: string
    password: string
    permissions: string[]
}

type Props = {
    defaultValues: SubAdminFormValues
    onSubmit: SubmitHandler<SubAdminFormValues>
}

const PERMISSIONS = [
    "Blogs",
    "Deals",
    "Group Travel",
    "Flights",
    "Airline Policy",
]

function normalizePermissions(raw?: string[]): string[] {
    if (!Array.isArray(raw)) return []
    return Array.from(
        new Set(
            raw
                .map((val) => {
                    if (typeof val !== "string") return undefined
                    const cleaned = val.trim().toLowerCase().replace(/[_-]+/g, " ")
                    const permission = cleaned === "airline policy" ? "policy" : cleaned
                    return PERMISSIONS.find((p) => p.toLowerCase() === permission)
                })
                .filter((v): v is string => Boolean(v))
        )
    )
}

export default function SubAdminForm({
    defaultValues,
    onSubmit,
}: Props) {
    const anchor = useComboboxAnchor()

    const {
        control,
        handleSubmit,
        formState: { isSubmitting },
    } = useForm<SubAdminFormValues>({
        defaultValues: {
            id: defaultValues.id,
            name: defaultValues.name ?? "",
            email: defaultValues.email ?? "",
            password: "",
            permissions: normalizePermissions(defaultValues.permissions),
        },
    })

    return (
        <div className="mx-auto w-full max-w-3xl">
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-100 px-6 py-5">
                    <h2 className="text-xl font-semibold text-gray-900">
                        {defaultValues.id ? "Edit Sub Admin" : "Create Sub Admin"}
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        {defaultValues.id
                            ? "Update sub-admin details and permissions."
                            : "Add a new sub-admin and configure their permissions."}
                    </p>
                </div>

                <form
                    className="space-y-6 p-6"
                    onSubmit={handleSubmit(onSubmit)}
                >
                    {/* Name */}
                    <Controller
                        name="name"
                        control={control}
                        render={({ field }) => (
                            <Field className="gap-2">
                                <FieldLabel htmlFor="subadmin-name">
                                    Full Name
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="subadmin-name"
                                        {...field}
                                        placeholder="Enter full name"
                                        className="h-11 rounded-lg"
                                    />
                                </FieldContent>
                            </Field>
                        )}
                    />

                    {/* Email */}
                    <Controller
                        name="email"
                        control={control}
                        render={({ field }) => (
                            <Field className="gap-2">
                                <FieldLabel htmlFor="subadmin-email">
                                    Email Address
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="subadmin-email"
                                        type="email"
                                        {...field}
                                        placeholder="example@gmail.com"
                                        className="h-11 rounded-lg"
                                    />
                                </FieldContent>
                            </Field>
                        )}
                    />

                    {/* Password */}
                    <Controller
                        name="password"
                        control={control}
                        render={({ field }) => (
                            <Field className="gap-2">
                                <FieldLabel htmlFor="subadmin-password">
                                    Password
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="subadmin-password"
                                        type="password"
                                        {...field}
                                        required={!defaultValues.id}
                                        placeholder={
                                            defaultValues.id
                                                ? "Leave blank to keep current password"
                                                : "Enter password"
                                        }
                                        className="h-11 rounded-lg"
                                    />
                                </FieldContent>
                            </Field>
                        )}
                    />

                    {/* Permissions */}
                    <Controller
                        name="permissions"
                        control={control}
                        render={({ field }) => {
                            const selected = Array.isArray(field.value) ? field.value : []

                            const togglePermission = (permission: string, checked: boolean) => {
                                const next = checked
                                    ? Array.from(new Set([...selected, permission]))
                                    : selected.filter((item) => item !== permission)

                                field.onChange(next)
                                field.onBlur()
                            }

                            return (
                                <Field className="gap-2">
                                    <div className="flex items-center justify-between">
                                        <FieldLabel>Permissions</FieldLabel>
                                        {selected.length > 0 && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    field.onChange([])
                                                    field.onBlur()
                                                }}
                                                className="text-xs font-medium text-slate-500 hover:text-slate-800"
                                            >
                                                Clear all ({selected.length})
                                            </button>
                                        )}
                                    </div>

                                    <FieldContent className="space-y-3">
                                        <div className="grid grid-cols-1 gap-2.5 rounded-lg border border-gray-200 p-3.5 sm:grid-cols-2">
                                            {PERMISSIONS.map((permission) => {
                                                const isChecked = selected.includes(permission)
                                                const checkboxId = `permission-${permission.toLowerCase().replace(/\s+/g, "-")}`

                                                return (
                                                    <label
                                                        key={permission}
                                                        htmlFor={checkboxId}
                                                        className={`flex cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2 text-sm transition-colors ${isChecked
                                                                ? "border-[#005049]/40 bg-[#005049]/5 font-medium text-slate-900"
                                                                : "border-transparent hover:bg-slate-50 text-slate-700"
                                                            }`}
                                                    >
                                                        <Checkbox
                                                            id={checkboxId}
                                                            checked={isChecked}
                                                            onCheckedChange={(checked) =>
                                                                togglePermission(permission, checked === true)
                                                            }
                                                        />
                                                        <span>{permission}</span>
                                                    </label>
                                                )
                                            })}
                                        </div>

                                        {selected.length > 0 && (
                                            <div className="flex flex-wrap gap-1.5">
                                                {selected.map((item) => (
                                                    <Badge
                                                        key={item}
                                                         className="rounded-md bg-[#005049]/10 text-[#005049]"
                                                    >
                                                        {item}
                                                    </Badge>
                                                ))}
                                            </div>
                                        )}
                                    </FieldContent>
                                </Field>
                            )
                        }}
                    />
                    {/* Submit */}
                    <div className="flex justify-end border-t border-gray-100 pt-4">
                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="h-11 bg-[#005049] px-7 text-white hover:bg-[#003f3a]"
                        >
                            {isSubmitting ? (
                                <>
                                    <Spinner className="h-4 w-4 animate-spin" />
                                    Submitting...
                                </>
                            ) : defaultValues.id ? (
                                "Update Sub Admin"
                            ) : (
                                "Create Sub Admin"
                            )}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    )
}