interface JsonViewProps {
  data: unknown;
  indent?: number;
}

function JsonToken({ type, value }: { type: string; value: string }) {
  const colors: Record<string, string> = {
    key: "text-blue-300",
    string: "text-green-300",
    number: "text-yellow-300",
    boolean: "text-purple-300",
    null: "text-red-400",
    punctuation: "text-zinc-400",
  };
  return <span className={colors[type] ?? "text-zinc-200"}>{value}</span>;
}

function renderValue(value: unknown, indent: number): React.ReactNode {
  if (value === null) return <JsonToken type="null" value="null" />;
  if (typeof value === "boolean") return <JsonToken type="boolean" value={String(value)} />;
  if (typeof value === "number") return <JsonToken type="number" value={String(value)} />;
  if (typeof value === "string") return <JsonToken type="string" value={`"${value}"`} />;

  const pad = "  ".repeat(indent);
  const innerPad = "  ".repeat(indent + 1);

  if (Array.isArray(value)) {
    if (value.length === 0) return <JsonToken type="punctuation" value="[]" />;
    return (
      <>
        <JsonToken type="punctuation" value="[" />
        {"\n"}
        {value.map((item, i) => (
          <span key={i}>
            {innerPad}
            {renderValue(item, indent + 1)}
            {i < value.length - 1 && <JsonToken type="punctuation" value="," />}
            {"\n"}
          </span>
        ))}
        {pad}
        <JsonToken type="punctuation" value="]" />
      </>
    );
  }

  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    if (entries.length === 0) return <JsonToken type="punctuation" value="{}" />;
    return (
      <>
        <JsonToken type="punctuation" value="{" />
        {"\n"}
        {entries.map(([k, v], i) => (
          <span key={k}>
            {innerPad}
            <JsonToken type="key" value={`"${k}"`} />
            <JsonToken type="punctuation" value=": " />
            {renderValue(v, indent + 1)}
            {i < entries.length - 1 && <JsonToken type="punctuation" value="," />}
            {"\n"}
          </span>
        ))}
        {pad}
        <JsonToken type="punctuation" value="}" />
      </>
    );
  }

  return <span className="text-zinc-200">{String(value)}</span>;
}

export default function JsonView({ data, indent = 0 }: JsonViewProps) {
  return (
    <pre className="text-xs font-mono bg-zinc-900 rounded p-3 mt-1 overflow-x-auto whitespace-pre leading-5">
      {renderValue(data, indent)}
    </pre>
  );
}
