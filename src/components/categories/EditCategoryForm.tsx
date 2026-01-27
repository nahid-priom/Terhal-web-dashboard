'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useEffect, useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { FloatingInput } from '@/components/common/floatingInput';
import { toast } from '@/components/hooks/common/use-toast';

import { Button } from '../common/button';
import { Label } from '../common/label';
import { useFileUpload } from '../hooks/files/useUpload';
import { Camera } from '../icons';
import { useUpdateCategory } from '../hooks/categories/useUpdateCategory';
import { useCategory } from '../hooks/categories/useCategory';
import CreateCategorySchema from '@/validations/CreateCategorySchema';

interface UpdateCategoriesFormProps {
  categoryId: string;
  locale: string;
}

const MAX_FILE_SIZE_MB = 2;

export default function UpdateCategoriesForm({ categoryId, locale }: UpdateCategoriesFormProps) {
  const { data: category, refetch: refetchCategory } = useCategory(categoryId);
  const { updateCategory } = useUpdateCategory();
  const router = useRouter();
  const { uploadSingle } = useFileUpload();
  const [categoryIcon, setCategoryIcon] = useState<any>('');
  const [categoryIconURL, setCategoryIconURL] = useState<any>('');
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const initialLoadRef = useRef(false);
  const t = useTranslations('translations');

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm({
    resolver: yupResolver(CreateCategorySchema(t)),
    defaultValues: {
      nameAr: '',
      nameEn: '',
      isVisible: true,
    },
  });

  const isVisible = watch('isVisible');

  useEffect(() => {
    if (category && !initialLoadRef.current) {
      initialLoadRef.current = true;

      reset({
        nameAr: category.nameAr || '',
        nameEn: category.nameEn || '',
        isVisible: category.isVisible ?? true,
      });

      setCategoryIcon(category.icon || '');
      setCategoryIconURL(category.icon || '');
    }
  }, [category, reset]);

  const uploadFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setImageCallback: (imageUrl: string) => void,
    setPathCallback: (path: string) => void,
  ) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      const fileSizeMB = file.size / (1024 * 1024);

      if (fileSizeMB > MAX_FILE_SIZE_MB) {
        toast({
          variant: 'error',
          description: 'File size exceeds 2MB. Please upload a smaller file.',
        });
        return;
      }

      try {
        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        const previewUrl = URL.createObjectURL(file);
        setImageCallback(previewUrl);

        const uploadResp = await uploadSingle(formData);
        if (uploadResp?.id) {
          setPathCallback(uploadResp.id);
        }
      } catch {
        toast({
          variant: 'error',
          description: 'Failed to upload image.',
        });
      } finally {
        setIsUploading(false);
      }
    }
  };

  const onSubmit = async (data: any) => {
    const _data: any = {
      nameAr: data.nameAr,
      nameEn: data.nameEn,
      isVisible: data.isVisible,
    };

    if (categoryIconURL !== category?.icon) {
      _data.icon = categoryIconURL;
    }

    try {
      setIsSubmitting(true);

      await updateCategory.mutateAsync({
        id: categoryId,
        data: _data,
      });

      await refetchCategory();
      router.push(`/${locale}/panel/categories/${categoryId}`);
    } catch (error: any) {
      toast({
        variant: 'error',
        description: error?.message || 'Failed to update category details.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] px-6 pb-6 pt-8">
      <form className="w-full space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4">
          <div>{t('pages.banner.edit_banner')}</div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              type="button"
              onClick={() => router.push(`/${locale}/panel/categories/${categoryId}`)}
            >
              {t('common.buttons.cancel')}
            </Button>
            <Button type="submit" disabled={isUploading || isSubmitting}>
              {isSubmitting ? t('common.buttons.saving') || 'Saving...' : t('common.buttons.save')}
            </Button>
          </div>
        </div>

        <div className="w-full lg:w-1/2">
          {/* Icon Upload */}
          <div className="relative mb-6 h-[150px] w-[150px] rounded-full border border-[#E7E7E7] bg-gray-200">
            {categoryIcon ? (
              <Image
                src={categoryIcon}
                alt="category upload"
                fill
                className="rounded-full object-cover"
              />
            ) : (
              <div className="flex size-full items-center justify-center text-sm text-gray-500">
                {t('common.buttons.click_to_upload_icon')}
              </div>
            )}

            <input
              onChange={e => uploadFile(e, setCategoryIcon, setCategoryIconURL)}
              type="file"
              hidden
              id="category-icon"
              accept="image/*"
            />

            <Label
              htmlFor="category-icon"
              className="absolute bottom-2 cursor-pointer rounded-full bg-7cb-500 p-2 ltr:right-1 rtl:left-1"
            >
              <Camera />
            </Label>
          </div>

          {/* Visibility Toggle */}
          <div className="mb-6 flex items-center justify-between rounded-lg border border-[#E7E7E7] p-3">
            <span className="text-sm font-medium">
              {t('components.table.fields.visibility')}
            </span>

            <label className="relative inline-flex cursor-pointer items-center">
              <input
                type="checkbox"
                className="sr-only peer"
                {...register('isVisible')}
              />
              <div className="peer h-6 w-11 rounded-full bg-gray-400 peer-checked:bg-primary-400 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all peer-checked:after:translate-x-full" />
            </label>
          </div>

          <div className="mb-4">
            <FloatingInput
              label={t('components.table.fields.name_ar')}
              error={errors?.nameAr?.message}
              {...register('nameAr')}
              type="text"
              locale={locale}
            />
          </div>

          <div className="mb-4">
            <FloatingInput
              label={t('components.table.fields.name_en')}
              {...register('nameEn')}
              error={errors?.nameEn?.message}
              type="text"
              locale={locale}
              className="rtl:font-english-medium"
            />
          </div>
        </div>
      </form>
    </div>
  );
}
