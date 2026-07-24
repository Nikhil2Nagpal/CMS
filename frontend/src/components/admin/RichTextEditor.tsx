"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import Table from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import { MathBlock, MathInline } from "@/lib/tiptap-math";
import type { JSONContent } from "@tiptap/core";

type Props = {
  value: JSONContent | Record<string, unknown>;
  onChange: (value: JSONContent) => void;
};

export function RichTextEditor({ value, onChange }: Props) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({ openOnClick: false }),
      Placeholder.configure({
        placeholder: "Write long-form content, lists, tables, equations…",
      }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
      MathBlock,
      MathInline,
    ],
    content: value as JSONContent,
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getJSON());
    },
    editorProps: {
      attributes: {
        class: "tiptap-editor",
      },
    },
    immediatelyRender: false,
  });

  if (!editor) return null;

  const insertMath = (display: boolean) => {
    const latex = window.prompt(
      display ? "Block equation (LaTeX)" : "Inline equation (LaTeX)",
      display ? "E = mc^2" : "a^2 + b^2 = c^2"
    );
    if (!latex) return;
    if (display) {
      editor.chain().focus().insertContent({ type: "mathBlock", attrs: { latex } }).run();
    } else {
      editor.chain().focus().insertContent({ type: "mathInline", attrs: { latex } }).run();
    }
  };

  return (
    <div className="editor-shell">
      <div className="editor-toolbar">
        <button type="button" onClick={() => editor.chain().focus().toggleBold().run()}>
          Bold
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()}>
          Italic
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          H2
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          Bullets
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          Numbered
        </button>
        <button
          type="button"
          onClick={() =>
            editor
              .chain()
              .focus()
              .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
              .run()
          }
        >
          Table
        </button>
        <button type="button" onClick={() => insertMath(false)}>
          Inline math
        </button>
        <button type="button" onClick={() => insertMath(true)}>
          Block math
        </button>
      </div>
      <div className="editor-content">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
