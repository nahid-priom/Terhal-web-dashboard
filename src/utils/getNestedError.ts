const getNestedError = <T extends Record<string, any>>(errors: T, name: string): any => {
  return name.split('.').reduce((acc, key) => (acc && acc[key] ? acc[key] : undefined), errors);
};

export default getNestedError;
