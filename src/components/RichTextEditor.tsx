import { useEffect, useRef, useState } from "react";
import { Bold, ImagePlus, Italic, List, ListOrdered, Underline } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { sanitizeRichHtml } from "@/lib/richText";

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  minHeight?: string;
}

const RichTextEditor = ({ value, onChange, placeholder, minHeight = "min-h-28" }: Props) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [imageOpen, setImageOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState("");

  useEffect(() => {
    if (!editorRef.current) return;
    const safeHtml = sanitizeRichHtml(value);
    if (editorRef.current.innerHTML !== safeHtml) editorRef.current.innerHTML = safeHtml;
  }, [value]);

  const format = (command: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false);
    if (editorRef.current) onChange(sanitizeRichHtml(editorRef.current.innerHTML));
  };

  const insertImage = () => {
    const url = imageUrl.trim();
    const safeUrl = /^(https?:\/\/|\/|\.\/|\.\.\/)/i.test(url);
    if (!editorRef.current || !safeUrl) return;
    const escapedUrl = url.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
    editorRef.current.insertAdjacentHTML("beforeend", `<img src="${escapedUrl}" alt="Gambar soal">`);
    onChange(sanitizeRichHtml(editorRef.current.innerHTML));
    setImageUrl("");
    setImageOpen(false);
    editorRef.current.focus();
  };

  const toolbar = [
    { label: "Tebal", icon: Bold, command: "bold" },
    { label: "Miring", icon: Italic, command: "italic" },
    { label: "Garis bawah", icon: Underline, command: "underline" },
    { label: "Daftar berpoin", icon: List, command: "insertUnorderedList" },
    { label: "Daftar bernomor", icon: ListOrdered, command: "insertOrderedList" },
  ];

  return (
    <div className="overflow-hidden rounded-md border border-input bg-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
      <div className="flex flex-wrap items-center gap-1 border-b bg-muted/40 p-1">
        {toolbar.map(({ label, icon: Icon, command }) => (
          <Button
            key={command}
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            title={label}
            aria-label={label}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => format(command)}
          >
            <Icon className="h-4 w-4" />
          </Button>
        ))}
        <Button
          type="button"
          variant={imageOpen ? "secondary" : "ghost"}
          size="icon"
          className="h-8 w-8"
          title="Sisipkan gambar dari tautan"
          aria-label="Sisipkan gambar dari tautan"
          onClick={() => setImageOpen((open) => !open)}
        >
          <ImagePlus className="h-4 w-4" />
        </Button>
      </div>

      {imageOpen && (
        <div className="flex gap-2 border-b p-2">
          <Input
            aria-label="Tautan gambar soal"
            value={imageUrl}
            onChange={(event) => setImageUrl(event.target.value)}
            onKeyDown={(event) => event.key === "Enter" && insertImage()}
            placeholder="https://..."
            className="h-9"
          />
          <Button type="button" size="sm" onClick={insertImage} disabled={!imageUrl.trim()}>
            Sisipkan
          </Button>
        </div>
      )}

      <div
        ref={editorRef}
        role="textbox"
        aria-label={placeholder}
        aria-multiline="true"
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={(event) => onChange(sanitizeRichHtml(event.currentTarget.innerHTML))}
        className={`${minHeight} max-h-72 overflow-y-auto px-3 py-2 text-sm leading-relaxed outline-none [&:empty]:before:pointer-events-none [&:empty]:before:text-muted-foreground [&:empty]:before:content-[attr(data-placeholder)] [&_img]:my-2 [&_img]:max-h-48 [&_img]:max-w-full [&_img]:object-contain [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5`}
      />
    </div>
  );
};

export default RichTextEditor;