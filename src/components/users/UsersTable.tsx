"use client";
import React, { useState } from "react";
import { SortingState } from "@tanstack/react-table";

import useUserColumns from "../hooks/users/useColumnUser";
import BaseTable from "../panel/BaseTable";
import { useUsers } from "../hooks/users/useUsers";
import UserFilters from "../filters/UserFilters";
import { Gender, Nationality, Role } from "@/types/userEnums";

interface UsersTableProps {
  locale: string;
}

export default function UsersTable({ locale }: UsersTableProps) {
  const [pagination, setPagination] = useState({ page: 1, take: 10 });
  const [searchParams, setSearchParams] = useState({
    searchTerm: "",
    gender: "",
    nationality: "",
    role: "",
  });
  const [sorting, setSorting] = useState<SortingState>([]);

  const apiSortBy = sorting?.[0]?.id;
  const apiSortOrder = sorting?.[0]?.desc ? "DESC" : "ASC";


  const { data: usersData, isLoading } = useUsers({
    page: pagination.page,
    take: pagination.take,
    searchTerm: searchParams.searchTerm,
    sortBy: apiSortBy,
    order: apiSortOrder,
    gender: searchParams.gender && searchParams.gender !== Gender.ALL ? searchParams.gender : undefined,
    nationality: searchParams.nationality && searchParams.nationality !== Nationality.ALL ? searchParams.nationality : undefined,
    role: searchParams.role && searchParams.role !== Role.ALL ? searchParams.role : undefined,
  });

  const columns = useUserColumns({ locale });

  const handleNextPage = () => {
    if (usersData?.meta?.hasNextPage) {
      setPagination((prev) => ({ ...prev, page: prev.page + 1 }));
    }
  };

  const handlePreviousPage = () => {
    if (usersData?.meta?.hasPreviousPage) {
      setPagination((prev) => ({ ...prev, page: prev.page - 1 }));
    }
  };

  const handleSearch = ({ search }: { search: string }) => {
    setSearchParams((prev) => ({ ...prev, searchTerm: search }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleFilterChange = ({ gender, nationality, role }: { gender?: string; nationality?: string; role?: string }) => {
    setSearchParams((prev) => ({
      ...prev,
      gender: gender !== undefined ? gender : prev.gender,
      nationality: nationality !== undefined ? nationality : prev.nationality,
      role: role !== undefined ? role : prev.role,
    }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleSortingChange = (
    updaterOrValue: SortingState | ((old: SortingState) => SortingState)
  ) => {
    setSorting((prevSorting) =>
      typeof updaterOrValue === "function"
        ? updaterOrValue(prevSorting)
        : updaterOrValue
    );
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const FiltersComponent = (
    <UserFilters
      onFilterChange={handleFilterChange}
      selectedGender={searchParams.gender}
      selectedNationality={searchParams.nationality}
      selectedRole={searchParams.role}
    />
  );

  return (
    <div className="px-6 py-9">
      <BaseTable
        columns={columns}
        dateFilter={false}
        data={usersData?.data || []}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        locale={locale}
        meta={
          usersData?.meta || {
            page: 1,
            take: 10,
            itemCount: 0,
            pageCount: 0,
            hasPreviousPage: false,
            hasNextPage: false,
          }
        }
        loading={isLoading}
        onNextPage={handleNextPage}
        onPreviousPage={handlePreviousPage}
        SearchAction={({ search }) => handleSearch({ search })}
        FiltersComponent={FiltersComponent}
      />
    </div>
  );
}
