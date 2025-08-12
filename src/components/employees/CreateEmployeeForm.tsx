"use client";
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';
import { z } from 'zod';

import { Button } from '@/components/common/button';
import { FloatingInput } from '@/components/common/floatingInput';
import { Label } from '@/components/common/label';
import { useEmployee } from '@/components/hooks/employees/useEmployee';
import { useAgencies } from '@/components/hooks/agencies/useAgencies';
import AgencySelect from '@/components/payments/AgencySelect';
import PhoneInput from '@/components/common/phoneInput';
import { useMe } from '@/components/hooks/auth/useMe';
import { Skeleton } from '@/components/common/skeleton';

interface CreateEmployeeFormProps {
    locale: string;
}

export default function CreateEmployeeForm({ locale }: CreateEmployeeFormProps) {
    const { onCreateEmployee } = useEmployee();
    const router = useRouter();
    const t = useTranslations('translations');
    const { me, loading: meLoading } = useMe(locale);

    const [submitting, setSubmitting] = useState(false);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const { data: agenciesResp, isLoading: agenciesLoading } = useAgencies({ page: 1, take: 50, all: true });
    const agencies = (agenciesResp?.data || []).map((a: any) => ({
        id: a.id,
        username: a.username,
        agencyName: a.agencyName,
        email: a.email,
        avatar: a?.avatar?.filePath,
    }));
    const [selectedAgency, setSelectedAgency] = useState<any | null>(null);
    const [form, setForm] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        password: '',
        status: 'active',
    });

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            // Zod validation
            const isAgencyRole = me?.role === 'agency';

            const CreateEmployeeSchemaForAdmin = z.object({
                firstName: z.string().optional(),
                lastName: z.string().optional(),
                email: z
                    .string({ required_error: t('validationMessages.emailIsRequired') })
                    .trim()
                    .min(1, t('validationMessages.emailIsRequired'))
                    .email(t('validationMessages.invalidEmailPattern')),
                phone: z
                    .string({ required_error: t('validationMessages.phoneIsRequired') })
                    .trim()
                    .min(1, t('validationMessages.phoneIsRequired')),
                password: z
                    .string({ required_error: t('validationMessages.passwordIsRequired') })
                    .trim()
                    .min(1, t('validationMessages.passwordIsRequired')),
                status: z.string().optional(),
                agency: z
                    .string({ required_error: t('validationMessages.agencyIsRequired') })
                    .min(1, t('validationMessages.agencyIsRequired')),
            });

            const CreateEmployeeSchemaForAgency = z.object({
                firstName: z.string().optional(),
                lastName: z.string().optional(),
                email: z
                    .string({ required_error: t('validationMessages.emailIsRequired') })
                    .trim()
                    .min(1, t('validationMessages.emailIsRequired'))
                    .email(t('validationMessages.invalidEmailPattern')),
                phone: z
                    .string({ required_error: t('validationMessages.phoneIsRequired') })
                    .trim()
                    .min(1, t('validationMessages.phoneIsRequired')),
                password: z
                    .string({ required_error: t('validationMessages.passwordIsRequired') })
                    .trim()
                    .min(1, t('validationMessages.passwordIsRequired')),
                status: z.string().optional(),
            });

            const schemaToUse = isAgencyRole ? CreateEmployeeSchemaForAgency : CreateEmployeeSchemaForAdmin;

            const dataToValidate = isAgencyRole
                ? { ...form }
                : { ...form, agency: selectedAgency?.id ?? '' };
            const parsed = schemaToUse.safeParse(dataToValidate);
            if (!parsed.success) {
                const zodFieldErrors: Record<string, string> = {};
                parsed.error.issues.forEach((issue) => {
                    const path = issue.path[0] as string;
                    if (path) zodFieldErrors[path] = issue.message;
                });
                setFieldErrors(zodFieldErrors);
                setSubmitting(false);
                return;
            }
            const payload: any = { ...form };
            payload.agency = isAgencyRole ? me?.id : selectedAgency.id;
            await onCreateEmployee(payload);
            setFieldErrors({});
            router.push(`/${locale}/panel/employees`);
        } catch (error) {
            // Show list of errors from backend without navigating
            const extractMessages = (err: any): string[] => {
                const data = err?.response?.data;
                let msgs: string[] = [];
                if (Array.isArray(data?.errors)) msgs = data.errors;
                else if (Array.isArray(data?.errorMessages)) msgs = data.errorMessages;
                else if (Array.isArray(data?.validationErrors)) msgs = data.validationErrors;
                else if (Array.isArray(data?.message)) msgs = data.message;
                else if (Array.isArray(data)) msgs = data;
                else {
                    if (data && typeof data === 'object') {
                        const firstArray = Object.values(data).find((v: any) => Array.isArray(v));
                        if (Array.isArray(firstArray)) msgs = firstArray as string[];
                    }
                }
                if (msgs.length > 0) return msgs;
                const maybeMsg = data?.message || err?.message;
                if (typeof maybeMsg === 'string') {
                    if (/^message\./.test(maybeMsg) || /VALIDATION_ERROR/i.test(maybeMsg)) {
                        return ['Validation error'];
                    }
                    return [maybeMsg];
                }
                return ['Something went wrong'];
            };

            const messages: string[] = extractMessages(error);

            // Map messages like "field - message" to field errors
            const nextFieldErrors: Record<string, string> = {};
            messages.forEach((msg) => {
                if (typeof msg !== 'string') return;
                const [rawField, ...rest] = msg.split(/\s*-\s*|:\s*/);
                const field = (rawField || '').trim();
                const reason = rest.join(' - ').trim() || msg;
                if (['firstName', 'lastName', 'email', 'phone', 'password', 'status', 'agency'].includes(field)) {
                    nextFieldErrors[field] = reason;
                }
            });
            setFieldErrors(nextFieldErrors);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] pb-6">
            <form className="w-full space-y-4 p-6" onSubmit={onSubmit} noValidate>
                <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4">
                    <div>{t('pages.employee.inviteEmployee')}</div>
                    <div className="flex gap-3">
                        <Button
                            variant="outline"
                            onClick={() => router.push(`/${locale}/panel/employees`)}
                            type="button"
                        >
                            {t('common.buttons.cancel')}
                        </Button>
                        <Button type="submit" disabled={submitting}>
                            {submitting ? t('common.buttons.creating') || 'Creating...' : t('common.buttons.create')}
                        </Button>
                    </div>
                </div>

                <div className="grid w-full gap-4 lg:w-1/2">
                    {!meLoading && me?.role !== 'agency' && (
                        <div className="space-y-2">
                            <Label>{t('components.table.fields.agency')}</Label>
                            {agenciesLoading ? (
                                <Skeleton className="h-10 w-full" />
                            ) : (
                                <AgencySelect
                                    agencies={agencies}
                                    selectedAgency={selectedAgency}
                                    onSelect={(agency) => {
                                        setSelectedAgency(agency);
                                        if (fieldErrors.agency) setFieldErrors((prev) => ({ ...prev, agency: '' }));
                                    }}
                                    placeholder={t('components.table.fields.select_agency')}
                                    error={fieldErrors.agency}
                                />
                            )}
                        </div>
                    )}
                    <FloatingInput
                        label={t('components.table.fields.firstName')}
                        value={form.firstName}
                        onChange={(e) => {
                            setForm({ ...form, firstName: e.target.value });
                            if (fieldErrors.firstName) setFieldErrors((prev) => ({ ...prev, firstName: '' }));
                        }}
                        type="text"
                        locale={locale}
                        error={fieldErrors.firstName}
                    />
                    <FloatingInput
                        label={t('components.table.fields.lastName')}
                        value={form.lastName}
                        onChange={(e) => {
                            setForm({ ...form, lastName: e.target.value });
                            if (fieldErrors.lastName) setFieldErrors((prev) => ({ ...prev, lastName: '' }));
                        }}
                        type="text"
                        locale={locale}
                        error={fieldErrors.lastName}
                    />
                    <FloatingInput
                        label={t('components.table.fields.email')}
                        value={form.email}
                        onChange={(e) => {
                            setForm({ ...form, email: e.target.value });
                            if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }));
                        }}
                        type="text"
                        locale={locale}
                        error={fieldErrors.email}
                    />
                    <div className="space-y-2">
                        <Label>{t('components.table.fields.phoneNumber')}</Label>
                        <PhoneInput
                            value={form.phone}
                            onChange={(value) => {
                                setForm({ ...form, phone: value });
                                if (fieldErrors.phone) setFieldErrors((prev) => ({ ...prev, phone: '' }));
                            }}
                            name="phone"
                            placeholder={t('components.table.fields.phoneNumber')}
                            defaultCountry="KW"
                            showAllCountries={true}
                            className="rtl:font-['GOTHAM']"
                            errorMessage={fieldErrors.phone}
                        />
                        <div className="mt-1 flex items-center rounded-md bg-amber-50 p-2 text-xs text-amber-700">
                            <svg xmlns="http://www.w3.org/2000/svg" className="mr-1.5 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                                <line x1="12" y1="9" x2="12" y2="13"></line>
                                <line x1="12" y1="17" x2="12.01" y2="17"></line>
                            </svg>
                            {t('components.form.phone_number_format_help')}
                        </div>
                    </div>
                    <FloatingInput
                        label={t('components.table.fields.password')}
                        value={form.password}
                        onChange={(e) => {
                            setForm({ ...form, password: e.target.value });
                            if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }));
                        }}
                        type="password"
                        locale={locale}
                        error={fieldErrors.password}
                    />
                </div>
            </form>
        </div>
    );
}


