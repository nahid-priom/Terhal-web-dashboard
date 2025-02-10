interface MessageProps {
  avatarClass?: string;
  sender?: string;
  message?: string;
  timestamp?: string;
  avatar?: string;
  status?: boolean;
  onclick?: () => void;
}

export default function Message({
  avatarClass = 'size-14 rounded-full bg-yellow-500',
  sender = '',
  message = '',
  timestamp = '',
  avatar = '',
  status,
  onclick,
}: MessageProps) {
  return (
    <div className="flex w-full items-start justify-between border-b border-[#E4E7EC] py-3 hover:cursor-pointer" onClick={onclick}>
      <div className="flex w-4/5 items-start gap-2 space-x-2">
        <div className="relative">
          <div className={avatarClass}>
            <img src={avatar} className="size-full rounded-full" />
          </div>
          <div className={`absolute bottom-0 size-3.5 rounded-full border border-white ltr:right-0 rtl:left-0 ${status ? 'bg-[#17B26A]' : 'bg-[#D0D5DD]'}`}></div>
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
      <div className="w-1/5 text-right text-xs font-normal text-[#667085] rtl:text-left">
        {timestamp}
      </div>
    </div>
  );
}
