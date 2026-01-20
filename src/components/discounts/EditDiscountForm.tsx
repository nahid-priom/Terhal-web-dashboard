'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/common/button';
import DatePickerField from '@/components/common/datePickerField';
import FloatingInputField from '@/components/common/floatingInputField';
import SelectOption from '@/components/common/selectOption';
import { toast } from '@/components/hooks/common/use-toast';
import { useDiscount } from '@/components/hooks/discounts/useDiscount';
import { useUpdateDiscount } from '@/components/hooks/discounts/useUpdateDiscount';
import CreateDiscountSchema from '@/validations/CreateDiscountSchema';

import { Form } from '../common/form';

interface EditDiscountFormProps {
  discountId: string;
  locale: string;
}

export default function EditDiscountForm({ discountId, locale }: EditDiscountFormProps) {
  const { data: discount } = useDiscount(discountId);
  const { mutateAsync: updateDiscount } = useUpdateDiscount();
  const router = useRouter();
  const t = useTranslations('translations');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Set minDate to today to only allow today and upcoming days
  const today = new Date();

  const discountTypeOptions = [
    { value: 'percentage', label: t('pages.discounts.discount_type_percentage') },
    { value: 'fixed_amount', label: t('pages.discounts.discount_type_fixed') },
  ];

  const form = useForm({
    resolver: yupResolver(CreateDiscountSchema(t)),
    defaultValues: {
      type: discount?.type || 'percentage',
      code: '',
      percentageValue: 0,
      fixedAmount: 0,
      minimumPurchaseAmount: 0,
      maximumDiscountAmount: 0,
      // Avoid defaulting to today; let the fetched discount set this value
      expiresAt: undefined as unknown as Date,
      maxUsage: 0
    },
  });

  const watchType = form.watch('type');

  const onSubmit = async (data: any) => {
    setIsSubmitting(true);
    try {
      // Create a new object with only the common fields
      let submitData: any = {
        type: data.type,
        code: data.code,
        expiresAt: data.expiresAt,
        maxUsage: data.maxUsage
      };

      // Add type-specific fields
      if (data.type === 'percentage') {
        submitData = {
          ...submitData,
          percentageValue: data.percentageValue,
          maximumDiscountAmount: data.maximumDiscountAmount
        };
      } else if (data.type === 'fixed_amount') {
        submitData = {
          ...submitData,
          fixedAmount: data.fixedAmount,
          minimumPurchaseAmount: data.minimumPurchaseAmount
        };
      }

      await updateDiscount({ id: discountId, data: submitData });
      router.push(`/${locale}/panel/discounts/${discountId}`);
    } catch (error: any) {
      console.error('Error updating discount:', error);
      toast({ variant: 'error', description: error?.message || 'Error updating discount.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (discount) {
      form.reset({
        type: discount.type || 'percentage',
        code: discount.code,
        percentageValue: discount.percentageValue,
        fixedAmount: discount.fixedAmount,
        minimumPurchaseAmount: discount.minimumPurchaseAmount,
        maximumDiscountAmount: discount.maximumDiscountAmount,
        expiresAt: new Date(discount.expiresAt),
        maxUsage: discount.maxUsage
      });
    }
  }, [discount, form]);

  if (!discount) {
    return <div>Loading...</div>;
  }

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] px-6 pb-6 pt-8">
      <Form {...form}>
        <form className="w-full space-y-8" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4">
            <div>{t('pages.discounts.edit_discount')}</div>
            <div className="flex gap-3">
              <Button variant="outline" type="button" onClick={() => router.push(`/${locale}/panel/discounts/${discountId}`)}>
                {t('common.buttons.cancel')}
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? t('common.buttons.saving') : t('common.buttons.save')}
              </Button>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]">
                {t('components.table.fields.code')}
              </div>
              <div className="w-full">
                <div className="flex flex-wrap gap-4">
                  <div className="w-full lg:w-1/3">
                    <FloatingInputField
                      label={t('components.table.fields.code')}
                      placeholder=" "
                      form={form}
                      name="code"
                      type="text"
                      locale={locale}
                      className='rtl:font-english-medium'
                    />
                  </div>
                </div>
              </div>
            </div>


            <div>
              <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]">
                {t('pages.discounts.discount_type')}
              </div>
              <div className="w-full">
                <div className="flex flex-wrap gap-4">
                  <div className="w-full lg:w-1/3">
                    <SelectOption
                      form={form}
                      name="type"
                      label={t('pages.discounts.discount_type')}
                      options={discountTypeOptions}
                      displayValue={option => option.label}
                      valueKey="value"
                      placeholder={t('common.buttons.select_option')}
                    />
                  </div>
                </div>
              </div>
            </div>

            {watchType === 'percentage' && (
              <>
                <div>
                  <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]">
                    {t('components.table.fields.percentage_value')}
                  </div>
                  <div className="w-full">
                    <div className="flex flex-wrap gap-4">
                      <div className="w-full lg:w-1/3">
                        <FloatingInputField
                          label={t('components.table.fields.percentage_value')}
                          placeholder=" "
                          form={form}
                          name="percentageValue"
                          type="number"
                          locale={locale}
                          className='rtl:font-english-medium'
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]">
                    {t('components.table.fields.maximum_discount')}
                  </div>
                  <div className="w-full">
                    <div className="flex flex-wrap gap-4">
                      <div className="w-full lg:w-1/3">
                        <FloatingInputField
                          label={t('components.table.fields.maximum_discount')}
                          placeholder=" "
                          form={form}
                          name="maximumDiscountAmount"
                          type="number"
                          locale={locale}
                          className='rtl:font-english-medium'
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {watchType === 'fixed_amount' && (
              <>
                <div>
                  <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]">
                    {t('components.table.fields.fixed_amount')}
                  </div>
                  <div className="w-full">
                    <div className="flex flex-wrap gap-4">
                      <div className="w-full lg:w-1/3">
                        <FloatingInputField
                          label={t('components.table.fields.fixed_amount')}
                          placeholder=" "
                          form={form}
                          name="fixedAmount"
                          type="number"
                          locale={locale}
                          className='rtl:font-english-medium'
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]">
                    {t('components.table.fields.minimum_purchase')}
                  </div>
                  <div className="w-full">
                    <div className="flex flex-wrap gap-4">
                      <div className="w-full lg:w-1/3">
                        <FloatingInputField
                          label={t('components.table.fields.minimum_purchase')}
                          placeholder=" "
                          form={form}
                          name="minimumPurchaseAmount"
                          type="number"
                          locale={locale}
                          className='rtl:font-english-medium'
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            <div>
              <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]">
                {t('components.table.fields.expireDate')}
              </div>
              <div className="w-full">
                <div className="flex flex-wrap gap-4">
                  <div className="w-full lg:w-1/3">
                    <DatePickerField
                      label={t('components.table.fields.expireDate')}
                      name="expiresAt"
                      form={form}
                      locale={locale}
                      minDate={today}
                      onChange={() => form.trigger('expiresAt')}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]">
                {t('components.table.fields.max_usage')}
              </div>
              <div className="w-full">
                <div className="flex flex-wrap gap-4">
                  <div className="w-full lg:w-1/3">
                    <FloatingInputField
                      label={t('components.table.fields.max_usage')}
                      placeholder=" "
                      form={form}
                      name="maxUsage"
                      type="number"
                      locale={locale}
                      className='rtl:font-english-medium'
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
}
