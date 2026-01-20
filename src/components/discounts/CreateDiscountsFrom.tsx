'use client';

import { yupResolver } from '@hookform/resolvers/yup';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React from 'react';
import { useForm } from 'react-hook-form';

import DatePickerField from '@/components/common/datePickerField';
import FloatingInputField from '@/components/common/floatingInputField';
import { useCreateDiscount } from '@/components/hooks/discounts/useCreateDiscount';
import CreateDiscountSchema from '@/validations/CreateDiscountSchema';
import SelectOption from '@/components/common/selectOption';

import { Button } from '../common/button';
import { Form } from '../common/form';

export default function CreateDiscountForm(props: any) {
  const locale = props.props;
  const t = useTranslations('translations');
  const router = useRouter();
  const createDiscount = useCreateDiscount();

  const discountTypeOptions = [
    { value: 'percentage', label: t('pages.discounts.discount_type_percentage') },
    { value: 'fixed_amount', label: t('pages.discounts.discount_type_fixed') },
  ];

  const form = useForm({
    resolver: yupResolver(CreateDiscountSchema(t)),
    defaultValues: {
      type: 'percentage',
      percentageValue: 0,
      fixedAmount: 0,
      minimumPurchaseAmount: 0,
      maximumDiscountAmount: 0,
      expiresAt: new Date(),
      maxUsage: 0
    },
  });

  const watchType = form.watch('type');

  const onSubmit = async (data: any) => {
    try {
      const formData = { ...data };

      // Remove fields based on discount type
      if (formData.type === 'percentage') {
        // Remove fixed_amount related fields
        delete formData.fixedAmount;
        delete formData.minimumPurchaseAmount;
      } else if (formData.type === 'fixed_amount') {
        // Remove percentage related fields
        delete formData.percentageValue;
        delete formData.maximumDiscountAmount;
      }

      await createDiscount.mutateAsync(formData);
      router.push(`/${locale}/panel/discounts`);
    } catch (error: any) {
      console.error('Error creating discount:', error.message);
    }
  };

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD]">
      <div className="pb-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="flex items-center justify-between border-b border-[#F2F4F7] px-6 py-3">
              <div className="text-lg font-semibold text-secondary-500">{t('pages.discounts.new_discount')}</div>


              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  disabled={createDiscount.isPending}
                  onClick={() => router.push(`/${locale}/panel/discounts`)}
                >
                  {t("common.buttons.cancel")}
                </Button>
                <Button
                  type="submit"
                  variant="default"
                  size="default"
                  disabled={createDiscount.isPending}
                >
                  {createDiscount.isPending ? t('common.buttons.creating') : t('common.buttons.create')}
                </Button>
              </div>
            </div>

            <div className="px-6">
              <div className="space-y-6">

                <div>
                  <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]">
                    {t('pages.discounts.discount_code')}
                  </div>
                  <div className="w-full">
                    <div className="flex flex-wrap gap-4">
                      <div className="w-full lg:w-1/3">
                        <FloatingInputField
                          label={t('pages.discounts.discount_code')}
                          placeholder=" "
                          form={form}
                          name="code"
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
                          minDate={new Date(new Date().setHours(0, 0, 0, 0))}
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
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
