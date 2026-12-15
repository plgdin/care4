import React from 'react';

interface NorthStarBulletProps {
  size?: number;
  className?: string;
}

/**
 * Red 4-point diamond North Star icon used as a visual marker before taglines.
 */
export const NorthStarBullet: React.FC<NorthStarBulletProps> = ({
  size = 13,
  className
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
    style={{ flexShrink: 0 }}
  >
    <path
      d="M12 1.2C12.85 9.15 14.85 11.15 22.8 12C14.85 12.85 12.85 14.85 12 22.8C11.15 14.85 9.15 12.85 1.2 12C9.15 11.15 11.15 9.15 12 1.2Z"
      fill="var(--color-accent-red, #dc2626)"
    />
  </svg>
);

