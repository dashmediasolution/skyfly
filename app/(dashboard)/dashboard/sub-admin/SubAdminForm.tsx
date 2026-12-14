
'use client'

import { useEffect } from "react"
import {
    useForm,
    Controller,
    type SubmitHandler,
} from "react-hook-form"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

import {
    Field,
    FieldLabel,
    FieldContent,
} from "@/components/ui/field"

import {
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
    ComboboxChips,
    ComboboxChip,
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

const permissions = [
    "Blog",
    "Deals",
    "Group Travel",
    "Flights",
    "Airline Policy",
]

export default function SubAdminForm({
    defaultValues,
    onSubmit,
}: Props) {

    const {
        control,
        handleSubmit,
        formState: { isSubmitting },
    } = useForm<SubAdminFormValues>({
        defaultValues: {
            ...defaultValues,
            password: "",
            permissions: defaultValues.permissions ?? [],
        },
    });


    return (
        <div className="w-full max-w-3xl mx-auto">
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

                <div className="border-b border-gray-100 px-6 py-5">
                    <h2 className="text-xl font-semibold text-gray-900">
                        {defaultValues.id
                            ? "Edit Sub Admin"
                            : "Create Sub Admin"}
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

                    <Controller
                        name="permissions"
                        control={control}
                        render={({ field }) => (
                            <Field className="gap-2">
                                <FieldLabel>Permissions</FieldLabel>

                                <FieldContent>
                                    <Combobox
                                        items={permissions}
                                        multiple
                                        value={field.value ?? []}
                                        onValueChange={field.onChange}
                                    >
                                        <ComboboxChips className="min-h-11 rounded-lg border-gray-300">
                                            <ComboboxInput placeholder="Select permissions..." />

                                            {(field.value ?? []).map((item) => (
                                                <ComboboxChip key={item}>
                                                    {item}
                                                </ComboboxChip>
                                            ))}
                                        </ComboboxChips>

                                        <ComboboxContent>
                                            <ComboboxEmpty>No permissions found.</ComboboxEmpty>

                                            <ComboboxList>
                                                {(item) => (
                                                    <ComboboxItem key={item} value={item}>
                                                        {item}
                                                    </ComboboxItem>
                                                )}
                                            </ComboboxList>
                                        </ComboboxContent>
                                    </Combobox>
                                </FieldContent>
                            </Field>
                        )}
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
