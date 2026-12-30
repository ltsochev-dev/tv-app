import { SidebarPicker, type SidebarControlProps } from './SidebarPicker';

interface ServerPickerProps extends SidebarControlProps {
  /** Key to display name, in display order. */
  servers: ReadonlyMap<string, string>;
  value: string | null | undefined;
  onChange: (key: string) => void;
}

export function ServerPicker({ servers, value, ...rest }: ServerPickerProps) {
  return (
    <SidebarPicker
      {...rest}
      focusKey="server-picker"
      title="Server"
      buttonLabel={(value != null && servers.get(value)) || 'Select server'}
      options={[...servers].map(([key, label]) => ({ key, label }))}
      value={value ?? undefined}
    />
  );
}
