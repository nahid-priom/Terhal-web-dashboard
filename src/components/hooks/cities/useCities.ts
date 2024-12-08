import { useState } from 'react';

import type { ICity } from '@/apis/cities';
import Cities from '@/apis/cities';
import axiosInstance from '@/libs/axiosInstance';

export function useCities() {
  const [cities, setCities] = useState<ICity[]>([]);
  const [fromCities, setFromCities] = useState<ICity[]>([]);
  const [toCities, setToCities] = useState<ICity[]>([]);

  const [loading, setLoading] = useState<boolean>(false);
  const city = new Cities(axiosInstance);
  const fromCity = new Cities(axiosInstance);
  const toCity = new Cities(axiosInstance);

  const getCities = async (search?: string) => {
    setLoading(true);
    try {
      const response = await city.getCityList(search ? `search=${search}` : '');
      setCities(response.data);
    }
    catch (error) {
      console.error('Failed to fetch cities:', error);
    }
    finally {
      setLoading(false);
    }
  };

  const getFromCities = async (search?: string) => {
    setLoading(true);
    try {
      const response = await fromCity.getCityList(search ? `search=${search}` : '');
      setFromCities(response.data);
    }
    catch (error) {
      console.error('Failed to fetch cities:', error);
    }
    finally {
      setLoading(false);
    }
  };

  const getToCities = async (search?: string) => {
    setLoading(true);
    try {
      const response = await toCity.getCityList(search ? `search=${search}` : '');
      setToCities(response.data);
    }
    catch (error) {
      console.error('Failed to fetch cities:', error);
    }
    finally {
      setLoading(false);
    }
  };

  return { cities, loading, getCities, fromCities, toCities, getFromCities, getToCities };
}
