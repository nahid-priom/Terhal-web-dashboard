import React from 'react';

interface SectionHeaderProps {
    title: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ title }) => {
    return (
        <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]">
            {title}
        </div>
    );
}; 