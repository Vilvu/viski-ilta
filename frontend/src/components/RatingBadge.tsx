import type { ReactNode } from 'react';
import { Paper, Text } from '@mantine/core';

interface RatingBadgeProps {
  label: string;
  value: ReactNode;
  /** Filled variant, used for the signed-in user's own score. */
  highlight?: boolean;
}

/** Small stacked label + score box shown on whiskey list rows. */
export default function RatingBadge({
  label,
  value,
  highlight,
}: RatingBadgeProps) {
  return (
    <Paper
      withBorder
      shadow="none"
      bg={highlight ? 'whisky.6' : 'whisky.0'}
      c={highlight ? 'white' : undefined}
      bd={highlight ? '1px solid whisky.6' : undefined}
      px="sm"
      py={6}
      miw={52}
      ta="center"
    >
      <Text fz="0.7rem" fw={600} tt="uppercase" lts="0.05em" opacity={0.7}>
        {label}
      </Text>
      <Text fz="1.1rem" fw={700} lh={1.3}>
        {value}
      </Text>
    </Paper>
  );
}
