import { UserRound } from 'lucide-react';
import { mediaUrl } from '../lib/api';

export function Avatar({ profile, size = 'md' }) {
  const sizes = {
    sm: 'w-9 h-9 text-sm',
    md: 'w-12 h-12',
    lg: 'w-20 h-20',
    xl: 'w-28 h-28',
  };
  const iconSizes = { sm: 16, md: 22, lg: 32, xl: 44 };

  return (
    <div
      className={`${sizes[size]} rounded-full overflow-hidden bg-gradient-to-br from-[#00d4aa]/20 to-cyan-400/20 border-2 border-[#00d4aa]/30 flex items-center justify-center shrink-0`}
    >
      {profile?.profile_picture ? (
        <img
          src={mediaUrl(profile.profile_picture)}
          alt={profile.display_name || profile.username || ''}
          className="w-full h-full object-cover"
        />
      ) : (
        <UserRound size={iconSizes[size]} className="text-[#00d4aa]" />
      )}
    </div>
  );
}
