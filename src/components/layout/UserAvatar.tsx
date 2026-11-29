'use client';

import { useEffect, useState } from 'react';

type UserAvatarProps = {
  name: string;
  email: string;
  avatar?: string | null;
  size?: number;
  className?: string;
};

export function getCartoonAvatarUrl(seed: string) {
  return `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(seed)}`;
}

export default function UserAvatar({
  name,
  email,
  avatar,
  size = 40,
  className = '',
}: UserAvatarProps) {
  const fallback = getCartoonAvatarUrl(email || name);
  const [src, setSrc] = useState(avatar || fallback);

  useEffect(() => {
    setSrc(avatar || fallback);
  }, [avatar, fallback]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={name}
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      onError={() => {
        if (src !== fallback) setSrc(fallback);
      }}
      className={`shrink-0 rounded-full bg-muted object-cover ring-2 ring-accent/30 ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
