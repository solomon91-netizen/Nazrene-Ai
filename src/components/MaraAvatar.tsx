import { useState } from 'react';
import { MARA_PORTRAIT_URL } from '../config/chatConfig.ts';

interface MaraAvatarProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showAvailability?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<MaraAvatarProps['size']>, string> = {
  xs: 'w-7 h-7',
  sm: 'w-9 h-9',
  md: 'w-11 h-11',
  lg: 'w-14 h-14',
  xl: 'w-20 h-20 sm:w-24 sm:h-24',
};

export function MaraAvatar({
  size = 'md',
  showAvailability = false,
  className = '',
}: MaraAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className={`relative inline-flex shrink-0 ${SIZE_CLASSES[size]} ${className}`}>
      {!imgFailed ? (
        <img
          src={MARA_PORTRAIT_URL}
          alt="Mara, Business Solutions Consultant at Nazrene AI"
          onError={() => setImgFailed(true)}
          className="w-full h-full rounded-full object-cover object-top ring-1 ring-[#DCD6CC] shadow-sm bg-[#ECE7DE]"
        />
      ) : (
        <div
          aria-label="Mara"
          className="w-full h-full rounded-full bg-[#242421] text-[#F8F5EF] font-bold flex items-center justify-center ring-1 ring-[#DCD6CC]"
        >
          M
        </div>
      )}

      {showAvailability && (
        <span
          title="Available"
          className="absolute bottom-0 right-0 block w-2.5 h-2.5 rounded-full bg-[#6E8B5B] ring-2 ring-[#242421]"
        />
      )}
    </div>
  );
}
