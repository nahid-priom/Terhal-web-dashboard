import { Check, Files } from 'lucide-react';
import React, { useState } from 'react';

interface IAgencyInfoCardProps {
  title: string;
  message: any;
  dir?: string
}

export default function AgencyInfoCard({
  title,
  message,
  dir
}: Readonly<IAgencyInfoCardProps>) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (message == null) return;

    await navigator.clipboard.writeText(String(message));
    setCopied(true);

    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="min-w-[100px] 2xl:min-w-[300px] border border-solid border-[#D0D5DD] p-3 flex rounded-[10px] w-full items-center justify-between px-2">
      <div>
        <p className="mb-2 text-[14px] font-[400] text-[#51525C] break-words whitespace-normal capitalize">{title}</p>
        <p className={`text-[16px] font-medium text-[#667085] break-words whitespace-normal rtl:font-english-medium ${dir} `}
          dir={dir}
        >{message}</p>

      </div>
      <button
        type="button"
        onClick={handleCopy}
        className="ml-2 text-[#667085] hover:text-[#1A1A1E] disabled:opacity-40"
        title="Copy"
      >
        {copied ? <Check size={18} /> : <Files size={18} />}
      </button>
    </div>
  );
}
