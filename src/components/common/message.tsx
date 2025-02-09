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
    <div className="flex items-start justify-between border-b border-[#E4E7EC] py-3" onClick={onclick}>
      <div className="flex items-start space-x-2">
        <div className="relative">
          <div className={avatarClass}>
            <img src={avatar} className="size-full rounded-full" />
          </div>
          <div className={`absolute bottom-0 right-0 size-3.5 rounded-full border border-white ${status ? 'bg-[#17B26A]' : 'bg-[#D0D5DD]'}`}></div>
        </div>
        <div>
          <div className="text-sm font-semibold text-[#101828]">
            {sender}
          </div>
          <div className="text-sm font-normal text-[#667085]">
            {message}
          </div>
        </div>
      </div>
      <div className="text-xs font-normal text-[#667085]">
        {timestamp}
      </div>
    </div>
  );
}
