import React from 'react';

export default function ReviewCard({
  name,
}: {
  name: string;
}) {
  console.log('name', name);
  return (
    <div className="rounded-2xl border border-[#E7E7E7] bg-[#F6F6F6] p-4">
      <div className="mb-4 flex items-start justify-between">
        <div className="flex items-center">
          <div className="size-[38px] rounded-full"></div>
          <div>
            <div className="text-sm font-medium text-[#353535]">Ahlam Mohammed</div>
            <div>***</div>
          </div>
        </div>
        <div className="text-sm font-normal text-[#5D5D5D]">
          1 day ago
        </div>
      </div>
      <div className="text-sm font-normal text-[#3D3D3D]">
        Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's
        standard...
      </div>
    </div>
  );
}
