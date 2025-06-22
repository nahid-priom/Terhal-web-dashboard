import React from 'react';
import { useTranslations } from 'next-intl';

import SimpleSelectOption from '../common/simpleSelectOption';
import { Gender, Role } from '@/types/userEnums';
import { useNationalities } from '../hooks/nationalities/useNationalities';

interface UserFiltersProps {
    onFilterChange: (filters: { gender?: string; nationality?: string; role?: string }) => void;
    selectedGender: string;
    selectedNationality: string;
    selectedRole: string;
}

const UserFilters: React.FC<UserFiltersProps> = ({
    onFilterChange,
    selectedGender,
    selectedNationality,
    selectedRole,
}) => {
    const t = useTranslations('translations');
    const { data: nationalities, isLoading: nationalitiesLoading } = useNationalities();

    // Convert Gender enum to array of objects for dropdown
    const genderOptions = Object.entries(Gender).map(([key, value]) => ({
        id: value,
        name: key,
        value,
    }));

    // Convert nationalities API data to array of objects for dropdown
    const nationalityOptions = nationalitiesLoading
        ? [
            {
                id: 'loading',
                name: 'Loading...',
                value: 'loading',
            }
        ]
        : [
            {
                id: 'all',
                name: t('components.table.fields.nationalities.all') || 'All',
                value: 'all',
            },
            ...(nationalities?.map((nationality) => ({
                id: nationality.id,
                name: nationality.nationality,
                value: nationality.id,
            })) || [])
        ];

    // Convert Role enum to array of objects for dropdown
    const roleOptions = Object.entries(Role).map(([key, value]) => ({
        id: value,
        name: key,
        value,
    }));

    const handleGenderChange = (value: string) => {
        onFilterChange({ gender: value, nationality: selectedNationality, role: selectedRole });
    };

    const handleNationalityChange = (value: string) => {
        // Prevent changes during loading
        if (value === 'loading') return;

        // Convert "all" back to empty string for the API filter
        const filterValue = value === 'all' ? '' : value;
        onFilterChange({ gender: selectedGender, nationality: filterValue, role: selectedRole });
    };

    const handleRoleChange = (value: string) => {
        onFilterChange({ gender: selectedGender, nationality: selectedNationality, role: value });
    };

    return (
        <div className="flex flex-wrap gap-4">
            <SimpleSelectOption
                label={t('components.table.fields.gender')}
                options={genderOptions}
                displayValue={(item) => t(`components.table.fields.genders.${item.value}`)}
                valueKey="value"
                value={selectedGender}
                onChange={handleGenderChange}
                placeholder={t('components.table.fields.select_gender')}
                className="w-48"
            />

            <SimpleSelectOption
                label={t('components.table.fields.nationality')}
                options={nationalityOptions}
                displayValue={(item) => item.name}
                valueKey="value"
                value={selectedNationality === '' ? 'all' : selectedNationality}
                onChange={handleNationalityChange}
                placeholder={t('components.table.fields.select_nationality')}
                searchable={true}
                searchKey="name"
                className="w-48"
            />

            <SimpleSelectOption
                label={t('components.table.fields.role')}
                options={roleOptions}
                displayValue={(item) => t(`components.table.fields.roles.${item.value}`)}
                valueKey="value"
                value={selectedRole}
                onChange={handleRoleChange}
                placeholder={t('components.table.fields.select_role')}
                className="w-48"
            />
        </div>
    );
};

export default UserFilters; 