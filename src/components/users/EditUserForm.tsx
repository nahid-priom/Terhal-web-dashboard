'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useEffect, useState, useRef } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { FloatingInput } from '@/components/common/floatingInput';
import { toast } from '@/components/hooks/common/use-toast';

import { Button } from '../common/button';
import { Label } from '../common/label';
import PhoneInput from '../common/phoneInput';

import { useUpdateUser } from '../hooks/users/useUpdateUser';
import { useUser } from '../hooks/users/useUser';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../common/select';
import FloatingDatePicker from '@/components/common/floatingDatePicker';
import { useNationalities } from '../hooks/nationalities/useNationalities';
import EditUserSchema from '@/validations/EditUserSchema';

interface UpdateUserFormProps {
  userId: string;
  locale: string;
}

export default function UpdateUserForm({ userId, locale }: UpdateUserFormProps) {
  const { data: user, refetch: refetchUser } = useUser(userId);
  const updateUser = useUpdateUser();
  const router = useRouter();
  const { data: nationalities, isLoading: nationalitiesLoading } = useNationalities();

  const [currentPhoneValue, setCurrentPhoneValue] = useState('');
  const [nationalitySearch, setNationalitySearch] = useState('');
  const [isNationalityOpen, setIsNationalityOpen] = useState(false);
  const initialLoadRef = useRef(false);
  const t = useTranslations('translations');


  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
    trigger,
    control,
  } = useForm({
    resolver: yupResolver(EditUserSchema(t)),
    defaultValues: {
      firstName: '',
      lastName: '',
      agencyName: '',
      email: '',
      phone: '',
      nationality: '',
      gender: '',
      description: '',
      birthdate: null,
    },
  });



  useEffect(() => {
    if (user && !initialLoadRef.current) {
      console.log('Initializing form with user data:', {
        phone: user.phone,
        nationality: user.nationality?.id,
        gender: user.gender,
        nationalitiesLoaded: !!nationalities
      });

      initialLoadRef.current = true;
      const formData = {
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        agencyName: user?.agencyName || '',
        email: user?.email || '',
        phone: user?.phone || '',
        nationality: user?.nationality?.id || '',
        gender: user?.gender || '',
        description: user?.description || '',
        birthdate: user?.birthdate ? new Date(user.birthdate) : null,
      };

      reset(formData, { keepErrors: false, keepDirty: false, keepTouched: false });

      // Ensure phone value is set in state
      if (user?.phone) {
        setCurrentPhoneValue(user.phone);
      }

      // Force trigger validation and set values after a short delay to ensure all values are set
      setTimeout(() => {
        trigger();

        // Force set gender if it's not set correctly
        if (user.gender && typeof user.gender === 'string' && !watch('gender')) { // Only set if no current value
          console.log('Force setting gender after form reset:', user.gender);
          setValue('gender', user.gender, { shouldValidate: false });
        }

        console.log('Form initialized successfully');
      }, 100);
    }
  }, [user, reset, trigger, setValue, watch]);

  // Additional effect to handle nationality when nationalities data loads after user data
  useEffect(() => {
    if (user?.nationality?.id && nationalities && nationalities.length > 0 && initialLoadRef.current) {
      const currentNationality = watch('nationality');
      if (!currentNationality || currentNationality !== user.nationality.id) {
        console.log('Setting nationality after nationalities loaded:', user.nationality.id);
        setValue('nationality', user.nationality.id, { shouldValidate: true });
      }
    }
  }, [nationalities, user?.nationality?.id, setValue, watch]);

  // Force set nationality after both user and nationalities are loaded
  useEffect(() => {
    if (user?.nationality?.id && nationalities && nationalities.length > 0) {
      // Check if the nationality exists in the nationalities list
      const nationalityExists = nationalities.find(n => n.id === user.nationality?.id);
      if (nationalityExists && user.nationality) {
        const currentValue = watch('nationality');
        if (currentValue !== user.nationality.id) {
          console.log('Force setting nationality:', user.nationality.id, 'Current:', currentValue);
          setValue('nationality', user.nationality.id, { shouldValidate: false });
        }
      } else {
        console.warn('User nationality not found in nationalities list:', user.nationality?.id);
      }
    }
  }, [user?.nationality?.id, nationalities, setValue, watch]);

  // Simplified gender effect - runs only once when form is first initialized
  useEffect(() => {
    if (user?.gender && typeof user.gender === 'string' && initialLoadRef.current) {
      const currentGender = watch('gender');
      if (!currentGender) { // Only set if there's no current value
        console.log('Initial gender setting:', user.gender);
        setValue('gender', user.gender, { shouldValidate: false });
      }
    }
  }, [user?.gender, setValue, watch]);

  // Additional delayed gender setting for first load issues - also only if no current value
  useEffect(() => {
    if (user?.gender && typeof user.gender === 'string' && initialLoadRef.current) {
      const timeoutId = setTimeout(() => {
        const currentGender = watch('gender');
        if (!currentGender && user.gender && typeof user.gender === 'string') { // Only set if there's no current value (don't override user changes)
          console.log('Delayed gender setting:', user.gender);
          setValue('gender', user.gender as string, { shouldValidate: false });
        }
      }, 300); // Longer delay for first load

      return () => clearTimeout(timeoutId);
    }
    return undefined;
  }, [user?.gender, setValue, watch]);

  // Reset initialLoadRef when userId changes to allow form reset for new user
  useEffect(() => {
    initialLoadRef.current = false;
    setCurrentPhoneValue('');
  }, [userId]);

  const handlePhoneInputChange = (phone: string) => {
    console.log('Phone input changed:', phone);
    // Only update if value has changed to prevent infinite loops
    if (phone !== currentPhoneValue) {
      setCurrentPhoneValue(phone);
      setValue('phone', phone, { shouldValidate: true });
    }
  };

  // Ensure phone value stays in sync - but only when form value changes
  const phoneFormValue = watch('phone');
  useEffect(() => {
    if (phoneFormValue && phoneFormValue !== currentPhoneValue) {
      console.log('Syncing phone value from form to state:', phoneFormValue);
      setCurrentPhoneValue(phoneFormValue);
    }
  }, [phoneFormValue]);

  // Filter nationalities based on search
  const filteredNationalities = nationalities?.filter((nationality) =>
    nationality.nationality.toLowerCase().includes(nationalitySearch.toLowerCase())
  ) || [];

  const onSubmit = async (data: any) => {
    console.log('Form validation errors:', errors);
    console.log('Form data being submitted:', data);
    console.log('Current form state:', {
      nationality: watch('nationality'),
      phone: watch('phone'),
      currentPhoneValue,
      userNationality: user?.nationality?.id
    });

    // Prepare data based on user role
    const _data = { ...data };

    // Format birthday to only include date part while preserving local date
    if (_data.birthdate) {
      const date = new Date(_data.birthdate);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      _data.birthdate = `${year}-${month}-${day}`;
    }

    if (user?.role === 'agency') {
      // For agency users, remove firstName and lastName, keep agencyName
      delete _data.firstName;
      delete _data.lastName;
    } else {
      // For non-agency users, remove agencyName, keep firstName and lastName
      delete _data.agencyName;
    }

    try {
      await updateUser.mutateAsync({
        id: userId,
        data: _data,
      });

      // toast({
      //   variant: 'success',
      //   description: t('common.message.item_updated'),
      // });

      await refetchUser();
      router.push(`/${locale}/panel/users/${userId}`);
    }
    catch (error: any) {
      console.log('API error:', error);
      toast({
        variant: 'error',
        description: error?.message || 'Failed to update user details.',
      });
    }
  };

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] px-6 pb-6 pt-8">
      <form
        action=""
        className="w-full space-y-4"
        onSubmit={(e) => {
          console.log('Form validation errors:', errors);
          handleSubmit(onSubmit)(e);
        }}
      >
        <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4">
          <div>{t('pages.user.edit_user')}</div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              type="button"
              onClick={() => router.push(`/${locale}/panel/users/${userId}`)}
            >
              {t('common.buttons.cancel')}
            </Button>
            <Button
              type="submit"
              disabled={updateUser.isPending}
            >
              {updateUser.isPending
                ? t('common.buttons.saving') || "Saving..."
                : t('common.buttons.save')
              }
            </Button>
          </div>
        </div>

        <div className="w-full lg:w-1/2">

          {user?.role === 'agency' ? (
            <div className="mb-4">
              <FloatingInput
                label={t('components.table.fields.agency_name')}
                error={errors?.agencyName?.message}
                {...register('agencyName')}
                placeholder="Company name"
                type="text"
                locale={locale}
              />
            </div>
          ) : (
            <>
              <div className="mb-4">
                <FloatingInput
                  label={t('components.table.fields.firstName')}
                  error={errors?.firstName?.message}
                  {...register('firstName')}
                  placeholder="First name"
                  type="text"
                  locale={locale}
                />
              </div>
              <div className="mb-4">
                <FloatingInput
                  label={t('components.table.fields.lastName')}
                  error={errors?.lastName?.message}
                  {...register('lastName')}
                  placeholder="Last name"
                  type="text"
                  locale={locale}
                />
              </div>
            </>
          )}

          <div className="mb-4">
            <FloatingInput
              label={t("components.table.fields.email")}
              {...register("email")}
              error={errors?.email?.message}
              placeholder="exp: company@gmail.com"
              type="text"
              locale={locale}
            />
          </div>

          <div className="mb-4">
            <Label className="ml-0 text-sm font-medium text-[#344054]">
              {t("components.table.fields.phoneNumber")}
            </Label>
            <PhoneInput
              value={currentPhoneValue}
              onChange={handlePhoneInputChange}
              name="phone"
              errorMessage={errors?.phone?.message}
              placeholder={t("components.table.fields.phoneNumber")}
              required
              showAllCountries={true}
            />
            <div className="mt-1 flex items-center rounded-md bg-amber-50 p-2 text-xs text-amber-700">
              <svg xmlns="http://www.w3.org/2000/svg" className="mr-1.5 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                <line x1="12" y1="9" x2="12" y2="13"></line>
                <line x1="12" y1="17" x2="12.01" y2="17"></line>
              </svg>
              {t("components.form.phone_number_format_help")}
            </div>
          </div>

          <div className="mb-4">
            <Label htmlFor="nationality" className="ml-0 text-sm font-medium text-[#344054]">
              {t('components.table.fields.nationality')}
            </Label>
            <Controller
              name="nationality"
              control={control}
              render={({ field }) => {
                console.log('Nationality Controller render:', {
                  fieldValue: field.value,
                  userNationality: user?.nationality?.id,
                  nationalitiesCount: nationalities?.length || 0,
                  nationalitiesLoaded: !!nationalities
                });

                return (
                  <Select
                    value={field.value || ''}
                    onValueChange={(value) => {
                      console.log('Nationality value changed:', value);
                      field.onChange(value);
                      setIsNationalityOpen(false);
                      setNationalitySearch('');
                    }}
                    disabled={nationalitiesLoading}
                    open={isNationalityOpen}
                    onOpenChange={setIsNationalityOpen}
                  >
                    <SelectTrigger className="h-14">
                      <SelectValue placeholder={t('components.table.fields.nationality') || 'Select nationality'}>
                        {field.value ? (
                          nationalities?.find(n => n.id === field.value)?.nationality || 'Unknown nationality'
                        ) : (
                          t('components.table.fields.nationality') || 'Select nationality'
                        )}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <div className="sticky top-[-4px] z-10 bg-white px-2 pt-2" onMouseDown={(e) => e.preventDefault()}>
                        <input
                          type="text"
                          placeholder={t('components.table.fields.search') || 'Search nationality...'}
                          value={nationalitySearch}
                          onChange={(e) => setNationalitySearch(e.target.value)}
                          className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                          onMouseDown={(e) => e.stopPropagation()}
                          onKeyDown={(e) => e.stopPropagation()}
                          autoFocus
                        />
                      </div>
                      {filteredNationalities.length > 0 ? (
                        filteredNationalities.map((nationality) => (
                          <SelectItem key={nationality.id} value={nationality.id}>
                            {nationality.nationality}
                          </SelectItem>
                        ))
                      ) : (
                        <div className="p-2 text-sm text-gray-500">
                          No results found
                        </div>
                      )}
                    </SelectContent>
                  </Select>
                );
              }}
            />
            {errors?.nationality?.message && (
              <p className="mt-1 text-xs text-red-500">{errors.nationality.message}</p>
            )}
          </div>

          <div className="mb-4">
            <Label htmlFor="gender" className="ml-0 text-sm font-medium text-[#344054]">
              {t('components.table.fields.gender')}
            </Label>
            <Controller
              name="gender"
              control={control}
              render={({ field }) => {
                console.log('Gender Controller render:', {
                  fieldValue: field.value,
                  userGender: user?.gender,
                  formInitialized: initialLoadRef.current
                });

                return (
                  <Select
                    value={field.value || ''}
                    onValueChange={(value) => {
                      console.log('Gender value changed:', value);
                      field.onChange(value);
                    }}
                  >
                    <SelectTrigger className="h-14">
                      <SelectValue placeholder="Select gender">
                        {field.value ? (
                          field.value === 'male' ? t('components.table.fields.genders.male') :
                            field.value === 'female' ? t('components.table.fields.genders.female') :
                              field.value === 'other' ? t('components.table.fields.genders.other') :
                                field.value === 'prefer_not_to_say' ? t('components.table.fields.genders.prefer_not_to_say') :
                                  field.value
                        ) : (
                          'Select gender'
                        )}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">{t('components.table.fields.genders.male')}</SelectItem>
                      <SelectItem value="female">{t('components.table.fields.genders.female')}</SelectItem>
                      <SelectItem value="other">{t('components.table.fields.genders.other')}</SelectItem>
                      <SelectItem value="prefer_not_to_say">{t('components.table.fields.genders.prefer_not_to_say')}</SelectItem>
                    </SelectContent>
                  </Select>
                );
              }}
            />
            {errors?.gender?.message && (
              <p className="mt-1 text-xs text-red-500">{errors.gender.message}</p>
            )}
          </div>

          <div className="mb-4">
            <Label htmlFor="birthdate" className="ml-0 text-sm font-medium text-[#344054]">
              {t('components.table.fields.birthdate')}
            </Label>
            <Controller
              name="birthdate"
              control={control}
              render={({ field }) => (
                <FloatingDatePicker
                  locale={locale}
                  date={field.value as Date}
                  name="birthdate"
                  error={errors?.birthdate}
                  setValue={(_name: string, date?: Date) => {
                    field.onChange(date);
                  }}
                  maxDate={new Date()}
                />
              )}
            />
          </div>

          <div className="mb-4">
            <textarea
              {...register('description')}
              placeholder={t('components.table.fields.description')}
              className="w-full
                          rounded-[10px]
                          border
                        border-[#D0D5DD]
                          bg-transparent
                          p-3
                          font-medium
                        text-[#667085]"
              rows={5}
            />
          </div>
        </div>
      </form>
    </div>
  );
}
