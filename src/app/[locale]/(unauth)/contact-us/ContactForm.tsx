'use client';

import { useState } from 'react';
import { useToast } from '@/components/hooks/common/use-toast';
import ContactUs from '@/apis/contactUs';
import type { ICreateContactUs } from '@/apis/contactUs';
import axiosInstance from '@/libs/axiosInstance';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useTranslations } from 'next-intl';
import ContactFormSchema from '@/validations/ContactFormSchema';
import { Form } from '@/components/common/form';
import FloatingInputField from '@/components/common/floatingInputField';
import FloatingTextAreaField from '@/components/common/floatingTextAreaField';
import { Button } from '@/components/common/button';

interface ContactFormProps {
    locale: string;
}

const contactUsApi = new ContactUs(axiosInstance);

const ContactForm = ({ locale }: ContactFormProps) => {
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const t = useTranslations('translations');

    const form = useForm<ICreateContactUs>({
        resolver: yupResolver(ContactFormSchema(t)),
        defaultValues: {
            name: '',
            email: '',
            message: ''
        }
    });

    const onSubmit = async (data: ICreateContactUs) => {
        setIsLoading(true);
        try {
            await contactUsApi.createContactUs(data);
            toast({
                title: locale === 'en' ? 'Success' : 'نجاح',
                description: locale === 'en'
                    ? 'Your message has been sent successfully'
                    : 'تم إرسال رسالتك بنجاح',
                variant: 'default',
            });
            form.reset();
        } catch (error) {
            toast({
                title: locale === 'en' ? 'Error' : 'خطأ',
                description: locale === 'en'
                    ? 'Failed to send message. Please try again.'
                    : 'فشل في إرسال الرسالة. يرجى المحاولة مرة أخرى.',
                variant: 'error',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const labels = {
        en: {
            name: 'Name',
            email: 'Email',
            message: 'Message',
            submit: 'Send Message',
            loading: 'Sending...'
        },
        ar: {
            name: 'الاسم',
            email: 'البريد الإلكتروني',
            message: 'الرسالة',
            submit: 'إرسال الرسالة',
            loading: 'جاري الإرسال...'
        }
    };

    const currentLabels = labels[locale as keyof typeof labels];

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="w-full max-w-md space-y-4">
                <div>
                    <FloatingInputField
                        label={currentLabels.name}
                        placeholder=" "
                        form={form}
                        name="name"
                        locale={locale}
                        disabled={isLoading}
                    />
                </div>
                <div>
                    <FloatingInputField
                        label={currentLabels.email}
                        placeholder=" "
                        form={form}
                        name="email"
                        type="email"
                        locale={locale}
                        disabled={isLoading}
                    />
                </div>
                <div>
                    <FloatingTextAreaField
                        label={currentLabels.message}
                        placeholder=" "
                        form={form}
                        name="message"
                        locale={locale}
                        rows={4}
                        disabled={isLoading}
                    />
                </div>
                <Button
                    type="submit"
                    className='w-full'
                    disabled={isLoading}
                >
                    {isLoading ? currentLabels.loading : currentLabels.submit}
                </Button>
            </form>
        </Form>
    );
};

export default ContactForm; 