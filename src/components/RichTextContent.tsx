import { sanitizeRichHtml } from "@/lib/richText";

interface Props {
  html: string;
  className?: string;
}

const RichTextContent = ({ html, className = "" }: Props) => (
  <div
    className={`break-words [&_a]:text-primary [&_a]:underline [&_img]:my-2 [&_img]:h-auto [&_img]:max-h-64 [&_img]:max-w-full [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5 ${className}`}
    dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(html) }}
  />
);

export default RichTextContent;