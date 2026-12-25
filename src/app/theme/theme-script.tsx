const script = `
  const theme = localStorage.getItem('theme');
  if (theme) document.documentElement.dataset.theme = theme;
`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
