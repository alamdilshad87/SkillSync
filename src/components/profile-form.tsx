import { useState } from 'react';
import { View } from 'react-native';

import { EXPERIENCE, INTERESTS, ROLES, SKILLS, type Experience } from '@/lib/catalog';
import { pickProfilePhoto } from '@/lib/photo';
import { profilePhoto } from '@/lib/seed';
import { colors, space } from '@/lib/theme';
import type { Profile } from '@/lib/types';

import { ChipPicker } from './chip-picker';
import { AppText, Avatar, Button, Chip, Row, TextField } from './ui';

export const emptyProfile: Profile = {
  name: '',
  role: '',
  experience: 'Intermediate',
  skills: [],
  lookingFor: [],
  interests: [],
  bio: '',
  location: '',
  github: null,
  photoUri: null,
};

const FIELD_NAMES: Record<string, string> = { name: 'name', role: 'role', skills: 'skills you bring', lookingFor: 'skills you need' };

export function validateProfile(p: Profile): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!p.name.trim()) errors.name = 'Please enter your name.';
  if (!p.role) errors.role = 'Pick the role that fits you best.';
  if (!p.skills.length) errors.skills = 'Add at least one skill you bring.';
  if (!p.lookingFor.length) errors.lookingFor = 'Add at least one skill you want in a teammate.';
  return errors;
}

export function ProfileForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial: Profile;
  submitLabel: string;
  onSubmit: (p: Profile) => void;
}) {
  const [p, setP] = useState<Profile>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoNote, setPhotoNote] = useState<string | null>(null);
  const set = <K extends keyof Profile>(key: K, value: Profile[K]) => setP((cur) => ({ ...cur, [key]: value }));

  const submit = () => {
    const e = validateProfile(p);
    setErrors(e);
    if (!Object.keys(e).length) onSubmit({ ...p, name: p.name.trim(), bio: p.bio.trim(), location: p.location.trim() });
  };

  const choosePhoto = async () => {
    setPhotoBusy(true);
    setPhotoNote(null);
    const r = await pickProfilePhoto();
    setPhotoBusy(false);
    if (r.ok) set('photoUri', r.uri);
    else if (r.reason === 'denied') setPhotoNote('Photo access was denied. You can allow it in your device settings.');
    else if (r.reason === 'failed') setPhotoNote("Couldn't use that image. Try a different photo.");
  };
  const photo = profilePhoto(p);

  return (
    <View style={{ gap: space.xl }}>
      <Row gap={space.lg}>
        <Avatar name={p.name || '?'} uri={photo} size={84} />
        <View style={{ flex: 1, gap: space.sm }}>
          <AppText variant="label">Profile photo</AppText>
          <AppText variant="caption">
            {p.photoUri ? 'Looking good!' : p.github ? 'Using your GitHub avatar. Add your own if you like.' : 'Profiles with a photo get more matches.'}
          </AppText>
          <Row gap={space.sm} style={{ flexWrap: 'wrap' }}>
            <Button small kind="secondary" icon="image-outline" title={p.photoUri ? 'Change' : 'Add photo'} onPress={choosePhoto} loading={photoBusy} />
            {p.photoUri ? <Button small kind="ghost" title="Remove" onPress={() => set('photoUri', null)} /> : null}
          </Row>
          {photoNote ? (
            <AppText variant="caption" style={{ color: colors.red }}>
              {photoNote}
            </AppText>
          ) : null}
        </View>
      </Row>

      <TextField label="Your name" value={p.name} onChangeText={(t) => set('name', t)} error={errors.name} maxLength={60} autoComplete="name" />
      <TextField label="City" value={p.location} onChangeText={(t) => set('location', t)} placeholder="e.g. Bengaluru" maxLength={60} />

      <Group title="I am a…" error={errors.role}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
          {ROLES.map((r) => (
            <Chip key={r} label={r} selected={p.role === r} onPress={() => set('role', r)} />
          ))}
        </View>
      </Group>

      <Group title="Experience">
        <View style={{ flexDirection: 'row', gap: space.sm }}>
          {EXPERIENCE.map((x) => (
            <Chip key={x} label={x} tone="blue" selected={p.experience === x} onPress={() => set('experience', x as Experience)} />
          ))}
        </View>
      </Group>

      <Group title="Skills I bring" hint={p.github ? 'Pre-filled from your GitHub languages. Adjust freely.' : undefined} error={errors.skills}>
        <ChipPicker options={SKILLS} value={p.skills} onChange={(v) => set('skills', v)} max={10} searchable />
      </Group>

      <Group title="Skills I'm looking for" hint="We match you with people who have these." error={errors.lookingFor}>
        <ChipPicker options={SKILLS} value={p.lookingFor} onChange={(v) => set('lookingFor', v)} max={6} searchable tone="blue" />
      </Group>

      <Group title="Interests">
        <ChipPicker options={INTERESTS.map((i) => i.label)} value={p.interests} onChange={(v) => set('interests', v)} max={6} emoji />
      </Group>

      <TextField
        label="Short bio"
        value={p.bio}
        onChangeText={(t) => set('bio', t)}
        placeholder="What do you want to build?"
        multiline
        maxLength={240}
        style={{ minHeight: 80, textAlignVertical: 'top' }}
        hint={`${p.bio.length}/240`}
      />

      {Object.keys(errors).length ? (
        <AppText variant="caption" style={{ color: colors.red }}>
          Please add your {Object.keys(errors).map((k) => FIELD_NAMES[k] ?? k).join(', ')} above.
        </AppText>
      ) : null}
      <Button title={submitLabel} onPress={submit} />
    </View>
  );
}

function Group({ title, hint, error, children }: { title: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: space.sm }}>
      <AppText variant="heading">{title}</AppText>
      {hint ? <AppText variant="caption">{hint}</AppText> : null}
      {children}
      {error ? (
        <AppText variant="caption" style={{ color: colors.red }}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}
