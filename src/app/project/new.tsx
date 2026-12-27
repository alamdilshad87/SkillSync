import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { ChipPicker } from '@/components/chip-picker';
import { Header } from '@/components/header';
import { AppText, Button, Screen, TextField } from '@/components/ui';
import { SKILLS } from '@/lib/catalog';
import { uid, useStore } from '@/lib/store';
import { colors, space } from '@/lib/theme';

export default function NewProject() {
  const { dispatch } = useStore();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [tried, setTried] = useState(false);

  const errors = {
    title: !title.trim() ? 'Give your project a name.' : null,
    description: description.trim().length < 20 ? 'Describe it in at least 20 characters.' : null,
    skills: !skills.length ? 'Pick at least one skill you need.' : null,
  };
  const valid = !errors.title && !errors.description && !errors.skills;

  const create = () => {
    setTried(true);
    if (!valid) return;
    const id = uid('p');
    dispatch({
      type: 'addProject',
      project: { id, title: title.trim(), description: description.trim(), skillsNeeded: skills, createdAt: new Date().toISOString(), invited: [] },
    });
    router.replace({ pathname: '/project/[id]', params: { id } });
  };

  return (
    <Screen edges={['top', 'bottom']} footer={<Button title="Create & find teammates" icon="sparkles" onPress={create} />}>
      <Header title="New project" close />
      <View style={{ gap: space.xl, marginTop: space.md }}>
        <TextField label="Project name" value={title} onChangeText={setTitle} placeholder="e.g. Campus marketplace app" maxLength={60} error={tried ? errors.title : null} />
        <TextField
          label="What are you building?"
          value={description}
          onChangeText={setDescription}
          placeholder="The problem, who it's for, and what you have so far."
          multiline
          maxLength={500}
          style={{ minHeight: 110, textAlignVertical: 'top' }}
          error={tried ? errors.description : null}
          hint={`${description.length}/500`}
        />
        <View style={{ gap: space.sm }}>
          <AppText variant="heading">Skills you need</AppText>
          <ChipPicker options={SKILLS} value={skills} onChange={setSkills} max={6} searchable tone="blue" />
          {tried && errors.skills ? (
            <AppText variant="caption" style={{ color: colors.red }}>
              {errors.skills}
            </AppText>
          ) : null}
        </View>
      </View>
    </Screen>
  );
}
