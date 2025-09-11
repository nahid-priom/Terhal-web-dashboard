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
          variant: "error",
          description: "File size exceeds 2MB. Please upload a smaller file."
        });
        return;
      }
      try {
        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        // First set the local preview image
        const previewUrl = URL.createObjectURL(file);
        setImageCallback(previewUrl);

        console.log('Uploading file...');
        const uploadResp = await uploadSingle(formData);
        console.log('Upload response:', uploadResp);

        if (uploadResp && uploadResp.id) {
          console.log('Setting path callback with ID:', uploadResp.id);
          setPathCallback(uploadResp.id);
        } else {
          console.error('Upload response missing ID');
        }
      }
      catch (error) {
        console.error('Error uploading file:', error);
        toast({
          variant: "error",
          description: "Failed to upload image."
        });
      }
      finally {
        setIsUploading(false);
      }
    }
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: yupResolver(CreateCategorySchema(t)),
    defaultValues: {
      nameAr: category?.nameAr || '',
      nameEn: category?.nameEn || '',
    },
  });

  useEffect(() => {
    if (category && !initialLoadRef.current) {
      initialLoadRef.current = true;
      reset({
        nameAr: category.nameAr || '',
        nameEn: category.nameEn || '',
      });
      setCategoryIcon(category?.icon || '');
      setCategoryIconURL(category?.icon || '');
    }
  }, [category, reset]);

  const onSubmit = async (data: any) => {

    const _data = {
      ...data,
    };

    // Only include image field if a new image was uploaded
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
    }
    catch (error: any) {
      toast({
        variant: 'error',
        description: error?.message || 'Failed to update category details.',
      });
    }
    finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] px-6 pb-6 pt-8">
      <form
        action=""
        className="w-full space-y-4"
        onSubmit={handleSubmit(onSubmit)}
      >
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
            <Button
              type="submit"
              disabled={isUploading || isSubmitting}
            >
              {isSubmitting
                ? t('common.buttons.saving') || "Saving..."
                : t('common.buttons.save')
              }
            </Button>
          </div>
        </div>

        <div className="w-full lg:w-1/2">

          {/* Category Icon Upload */}
          <div className="relative mb-6 h-[150px] w-[150px] rounded-full border border-[#E7E7E7] bg-gray-200">
            {categoryIcon ? (
              <Image
                src={categoryIcon}
                alt="category upload"
                layout="fill"
                objectFit="cover"
                className="rounded-full"
              />
            ) : (
              <div className="flex size-full items-center text-sm justify-center text-gray-500">

                {t("common.buttons.click_to_upload_icon")}

              </div>
            )}
            <input
              onChange={e => uploadFile(e, setCategoryIcon, setCategoryIconURL)}
              type="file"
              name="file-upload-category"
              hidden
              id="category-icon"
              className="hidden"
              size={500000}
              accept="image/png, image/jpeg, image/jpg, image/svg+xml, image/webp, image/gif"
            />
            <Label
              className="absolute bottom-2 cursor-pointer rounded-full bg-7cb-500 p-2 ltr:right-1 rtl:left-1"
              htmlFor="category-icon"
            >
              <Camera />
            </Label>
          </div>

          <div className="mb-4 w-fit flex items-center rounded-md bg-amber-50 p-2 text-xs text-amber-700">
            <svg xmlns="http://www.w3.org/2000/svg" className="mr-1.5 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
              <line x1="12" y1="9" x2="12" y2="13"></line>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
            {t('validationMessages.formats')}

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
              label={t("components.table.fields.name_en")}
              {...register("nameEn")}
              error={errors?.nameEn?.message}
              type="text"
              locale={locale}
              className="rtl:font-['GOTHAM']"
            />
          </div>
        </div>
      </form>
    </div>
  );
}
