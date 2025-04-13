'use client';

import { yupResolver } from '@hookform/resolvers/yup';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React from 'react';
import { useForm } from 'react-hook-form';

import DatePickerField from '@/components/common/datePickerField';
import FloatingInputField from '@/components/common/floatingInputField';
import { useToast } from '@/components/hooks/common/use-toast';
import CreateDiscountSchema from '@/validations/CreateDiscountSchema';

import { Button } from '../common/button';
import { Form } from '../common/form';

export default function CreateDiscountForm(props: any) {
  const locale = props.props;
  const t = useTranslations('translations');
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm({
    resolver: yupResolver(CreateDiscountSchema(t)),
    defaultValues: {
      name: '',

    },
  });

  const onSubmit = async (data: any) => {
    try {
      // TODO: Implement discount creation logic
      console.log('Form data:', data);
      toast({
        variant: 'success',
        description: t('common.message.item_created'),
      });
      router.push('/discounts');
    } catch (error) {
      console.error('Error creating discount:', error);
      toast({
        variant: 'error',
        description: t('common.message.no_permissions'),
      });
    }
  };

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD]">
      <div className="pb-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="flex items-center justify-between border-b border-[#F2F4F7] px-6 py-3">
              <div className="text-lg font-semibold text-secondary-500">{t('pages.discounts.new_discount')}</div>
              <Button
                type="submit"
                variant="default"
                size="default"
              >
                {t('common.buttons.create')}
              </Button>
            </div>

            <div className="px-6">
              <div className="space-y-6">
                <div>
                  <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]">
                    {t('components.table.fields.name')}
                  </div>
                  <div className="w-full">
                    <div className="flex flex-wrap gap-4">
                      <div className="w-full lg:w-1/2">
                        <FloatingInputField
                          label={t('components.table.fields.name')}
                          placeholder=" "
                          form={form}
                          name="name"
                          locale={locale}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]">
                    {t('pages.discounts.discount_code')}
                  </div>
                  <div className="w-full">
                    <div className="flex flex-wrap gap-4">
                      <div className="w-full lg:w-1/2">
                        <FloatingInputField
                          label={t('pages.discounts.discount_code')}
                          placeholder=" "
                          form={form}
                          name="code"
                          locale={locale}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]">
                    {t('pages.discounts.discount_value')}
                  </div>
                  <div className="w-full">
                    <div className="flex flex-wrap gap-4">
                      <div className="w-full lg:w-1/2">
                        <FloatingInputField
                          label={t('pages.discounts.discount_value')}
                          placeholder=" "
                          form={form}
                          name="percentage"
                          type="number"
                          locale={locale}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]">
                    {t('pages.discounts.discount_start_date')} - {t('pages.discounts.discount_end_date')}
                  </div>
                  <div className="w-full">
                    <div className="flex flex-wrap gap-4">
                      <div className="w-full lg:w-1/2">
                        <DatePickerField
                          label={t('pages.discounts.discount_start_date')}
                          name="startDate"
                          form={form}
                          locale={locale}
                        />
                      </div>
                      <div className="w-full lg:w-1/2">
                        <DatePickerField
                          label={t('pages.discounts.discount_end_date')}
                          name="endDate"
                          form={form}
                          locale={locale}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
