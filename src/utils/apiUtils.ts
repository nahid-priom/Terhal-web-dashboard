export const extractData = <T>(response: any): T => {
  if (response?.data?.data) {
    return response.data.data;
  }
  throw new Error('Invalid response format');
};
