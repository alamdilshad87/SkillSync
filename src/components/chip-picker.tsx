import { useState } from 'react';
import { View } from 'react-native';

import { interestEmoji } from '@/lib/catalog';
import { space } from '@/lib/theme';

import { AppText, Chip, TextField } from './ui';

/** Multi-select chips with an optional filter box and a cap on selections. */
export function ChipPicker({
  options,
  value,
  onChange,
  max,
  searchable,
  emoji,
  tone = 'pink',
}: {
  options: readonly string[];
  value: string[];
  onChange: (next: string[]) => void;
  max?: number;
  searchable?: boolean;
  emoji?: boolean;
  tone?: 'pink' | 'blue';
}) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  // Selected items first so they're always visible.
  const visible = [...value.filter((v) => options.includes(v)), ...options.filter((o) => !value.includes(o))].filter(
    (o) => !q || o.toLowerCase().includes(q) || value.includes(o),
  );

  const toggle = (item: string) => {
    if (value.includes(item)) onChange(value.filter((v) => v !== item));
    else if (!max || value.length < max) onChange([...value, item]);
  };

  return (
    <View style={{ gap: space.md }}>
      {searchable ? (
        <TextField icon="search" placeholder="Filter…" value={query} onChangeText={setQuery} autoCorrect={false} />
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
        {visible.map((o) => (
          <Chip
            key={o}
            label={o}
            emoji={emoji ? interestEmoji(o) : undefined}
            selected={value.includes(o)}
            onPress={() => toggle(o)}
            tone={tone}
          />
        ))}
      </View>
      {max ? (
        <AppText variant="caption">
          {value.length}/{max} selected{value.length >= max ? '. Remove one to pick another.' : ''}
        </AppText>
      ) : null}
    </View>
  );
}
