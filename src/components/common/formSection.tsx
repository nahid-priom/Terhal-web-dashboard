import React from 'react';

interface FormSectionProps {
    children: React.ReactNode;
}

export const FormSection: React.FC<FormSectionProps> = ({ children }) => {
    return (
        <div className="w-full">
            <div className="flex flex-wrap gap-4">
                <div className="w-full">
                    {children}
                </div>
            </div>
        </div>
    );
}; 