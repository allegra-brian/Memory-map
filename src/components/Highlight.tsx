/** Renders `text` with the [start, end) range wrapped in <mark>. */
export function Highlight({ text, range }: { text: string; range: [number, number] }) {
  const [start, end] = range;
  if (start < 0 || end <= start || end > text.length) return <>{text}</>;
  return (
    <>
      {text.slice(0, start)}
      <mark>{text.slice(start, end)}</mark>
      {text.slice(end)}
    </>
  );
}
