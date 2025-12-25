import { useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { ReactNode } from "react";

interface MessageProps {
  avatarClass?: string;
  sender?: string;
  message?: string | ReactNode;
  timestamp?: string;
  unreadMessageCount?: any;
  avatar?: string;
  status?: boolean;
  onclick?: () => void;
  isActive?: boolean;
  role?: string;
}

export default function Message({
  avatarClass = 'size-14 rounded-full',
  sender = '',
  message = '',
  timestamp = '',
  unreadMessageCount = '',
  avatar = '',
  status,
  onclick,
  isActive,
  role,
}: MessageProps) {
  const router = useRouter();
  const locale = useLocale();



  return (
    <div
      className={`flex w-full items-start justify-between border-b border-[#E4E7EC] px-2 py-3 hover:cursor-pointer
    ${isActive ? 'bg-gray-100' : 'hover:bg-gray-50'}`}
      onClick={onclick}
    >
      <div className="flex w-3/5 items-start gap-2 space-x-2">
        <div className="relative">
          <div className={avatarClass}>
            <img
              src={(!avatar || !avatar.length) ? "/images/no-image-placeholder.jpg" : avatar}
              className="size-full rounded-full"
            />

          </div>
          {role !== 'admin' && (
            <div
              className={`absolute bottom-0 size-3.5 rounded-full border border-white ltr:right-0 rtl:left-0 ${status ? 'bg-[#17B26A]' : 'bg-[#D0D5DD]'}`}
            >
            </div>
          )}
        </div>
        <div>
          <div className="text-sm font-semibold text-[#101828]">
            {sender}
          </div>
          <div className="line-clamp-2 overflow-hidden text-sm font-normal text-[#667085]">
            {message}
          </div>
        </div>
      </div>
      <div className="flex w-2/5 flex-col items-end gap-2">
        <div className=" text-right text-xs font-normal text-[#667085] rtl:text-left">
          {timestamp}
        </div>
        {unreadMessageCount > 0 && (
          <div
            className="flex size-7  items-center justify-center rounded-full bg-[#5E9EA6] p-1 text-sm text-white"
          >
            {unreadMessageCount}
          </div>
        )}
      </div>
    </div>
  );
}
