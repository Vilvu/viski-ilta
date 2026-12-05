import { useTranslation } from 'react-i18next';
import { SimpleGrid, Stack, Textarea, TextInput } from '@mantine/core';
import type { WhiskeyFormFields } from '@/lib/recognize';

interface WhiskeyFieldsProps {
  form: WhiskeyFormFields;
  /** Called with only the field that changed; merge it into the form state. */
  onChange: (patch: Partial<WhiskeyFormFields>) => void;
}

const toNumber = (value: string) => (value ? Number(value) : undefined);

/** The whiskey fields shared by the add-whiskey and edit-whiskey forms. */
export default function WhiskeyFields({ form, onChange }: WhiskeyFieldsProps) {
  const { t } = useTranslation();

  return (
    <Stack gap="md">
      <SimpleGrid cols={{ base: 1, sm: 2 }}>
        <TextInput
          label={t('eventDetail.formLabels.name')}
          required
          value={form.name ?? ''}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder={t('eventDetail.placeholders.whiskeyName')}
        />
        <TextInput
          label={t('eventDetail.formLabels.distillery')}
          value={form.distillery ?? ''}
          onChange={(e) => onChange({ distillery: e.target.value })}
          placeholder={t('eventDetail.placeholders.distillery')}
        />
      </SimpleGrid>
      <SimpleGrid cols={{ base: 1, sm: 3 }}>
        <TextInput
          label={t('eventDetail.formLabels.region')}
          value={form.region ?? ''}
          onChange={(e) => onChange({ region: e.target.value })}
          placeholder={t('eventDetail.placeholders.region')}
        />
        <TextInput
          label={t('eventDetail.formLabels.age')}
          type="number"
          min="1"
          max="100"
          value={form.age ?? ''}
          onChange={(e) => onChange({ age: toNumber(e.target.value) })}
        />
        <TextInput
          label={t('eventDetail.formLabels.abv')}
          type="number"
          min="1"
          max="100"
          step="0.1"
          value={form.abv ?? ''}
          onChange={(e) => onChange({ abv: toNumber(e.target.value) })}
        />
      </SimpleGrid>
      <Textarea
        label={t('eventDetail.formLabels.description')}
        value={form.description ?? ''}
        onChange={(e) => onChange({ description: e.target.value })}
        rows={2}
        placeholder={t('eventDetail.placeholders.tastingNotes')}
      />
    </Stack>
  );
}
