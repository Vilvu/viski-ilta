import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../test/renderWithProviders';
import WhiskeyFields from './WhiskeyFields';

describe('WhiskeyFields', () => {
  it('renders the six translated fields with their values', () => {
    renderWithProviders(
      <WhiskeyFields
        form={{ name: 'Oban 14', region: 'Highland', age: 14, abv: 43 }}
        onChange={() => {}}
      />,
    );
    expect(screen.getByLabelText(/^Name/)).toHaveValue('Oban 14');
    expect(screen.getByLabelText('Distillery')).toHaveValue('');
    expect(screen.getByLabelText('Region')).toHaveValue('Highland');
    expect(screen.getByLabelText('Age')).toHaveValue(14);
    expect(screen.getByLabelText('ABV')).toHaveValue(43);
    expect(screen.getByLabelText('Description')).toHaveValue('');
  });

  it('reports a text edit as a patch of just that field', async () => {
    const onChange = vi.fn();
    renderWithProviders(<WhiskeyFields form={{}} onChange={onChange} />);
    await userEvent.type(screen.getByLabelText('Region'), 'I');
    expect(onChange).toHaveBeenCalledWith({ region: 'I' });
  });

  it('emits numbers for age and ABV, and undefined when cleared', async () => {
    const onChange = vi.fn();
    renderWithProviders(
      <WhiskeyFields form={{ age: 12 }} onChange={onChange} />,
    );
    await userEvent.clear(screen.getByLabelText('Age'));
    expect(onChange).toHaveBeenLastCalledWith({ age: undefined });
    await userEvent.type(screen.getByLabelText('ABV'), '4');
    expect(onChange).toHaveBeenLastCalledWith({ abv: 4 });
  });
});
