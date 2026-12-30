import { SidebarPicker, type SidebarControlProps, type SidebarOption } from './SidebarPicker';

interface SubtitlePickerProps extends SidebarControlProps {
  /** Key to display name, in display order. "Off" is added automatically. */
  subtitles: ReadonlyMap<string, string>;
  /** null or undefined means off. */
  value: string | null | undefined;
  onChange: (key: string | null) => void;
}

export function SubtitlePicker({ subtitles, value, ...rest }: SubtitlePickerProps) {
  const options: SidebarOption<string | null>[] = [
    { key: null, label: 'Off' },
    ...[...subtitles].map(([key, label]) => ({ key, label })),
  ];
  const current = value != null ? subtitles.get(value) : undefined;

  return (
    <SidebarPicker
      {...rest}
      focusKey="subtitle-picker"
      title="Subtitles"
      buttonLabel={current ? `Subtitles: ${current}` : 'Subtitles'}
      options={options}
      value={value ?? null}
    />
  );
}
