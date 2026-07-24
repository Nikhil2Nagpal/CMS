"use client";

import type { ReactNode } from "react";
import katex from "katex";
import type { JSONContent } from "@tiptap/core";

type Node = JSONContent;

function renderMarks(text: string, marks?: Array<{ type: string; attrs?: Record<string, unknown> }>) {
  let el: ReactNode = text;
  if (!marks?.length) return el;

  for (const mark of marks) {
    if (mark.type === "bold") el = <strong key="b">{el}</strong>;
    if (mark.type === "italic") el = <em key="i">{el}</em>;
    if (mark.type === "code") el = <code key="c">{el}</code>;
    if (mark.type === "link") {
      el = (
        <a key="a" href={String(mark.attrs?.href ?? "#")} target="_blank" rel="noreferrer">
          {el}
        </a>
      );
    }
  }
  return el;
}

function katexHtml(latex: string, displayMode: boolean) {
  try {
    return katex.renderToString(latex, {
      throwOnError: false,
      displayMode,
    });
  } catch {
    return latex;
  }
}

function renderNode(node: Node, index: number): ReactNode {
  if (!node) return null;

  if (node.type === "text") {
    return (
      <span key={index}>{renderMarks(node.text ?? "", node.marks as never)}</span>
    );
  }

  if (node.type === "mathInline") {
    const latex = String(node.attrs?.latex ?? "");
    return (
      <span
        key={index}
        className="math-inline"
        dangerouslySetInnerHTML={{ __html: katexHtml(latex, false) }}
      />
    );
  }

  if (node.type === "mathBlock") {
    const latex = String(node.attrs?.latex ?? "");
    return (
      <div
        key={index}
        className="math-block"
        dangerouslySetInnerHTML={{ __html: katexHtml(latex, true) }}
      />
    );
  }

  const children = (node.content ?? []).map((child, i) => renderNode(child, i));

  switch (node.type) {
    case "doc":
      return <div key={index} className="rich-doc">{children}</div>;
    case "paragraph":
      return <p key={index}>{children.length ? children : <br />}</p>;
    case "heading": {
      const level = Number(node.attrs?.level ?? 2);
      if (level === 1) return <h1 key={index}>{children}</h1>;
      if (level === 3) return <h3 key={index}>{children}</h3>;
      return <h2 key={index}>{children}</h2>;
    }
    case "bulletList":
      return <ul key={index}>{children}</ul>;
    case "orderedList":
      return <ol key={index}>{children}</ol>;
    case "listItem":
      return <li key={index}>{children}</li>;
    case "blockquote":
      return <blockquote key={index}>{children}</blockquote>;
    case "codeBlock":
      return (
        <pre key={index}>
          <code>{node.content?.map((c) => c.text).join("")}</code>
        </pre>
      );
    case "horizontalRule":
      return <hr key={index} />;
    case "table":
      return (
        <div key={index} className="table-wrap">
          <table>{children}</table>
        </div>
      );
    case "tableRow":
      return <tr key={index}>{children}</tr>;
    case "tableHeader":
      return <th key={index}>{children}</th>;
    case "tableCell":
      return <td key={index}>{children}</td>;
    default:
      return <div key={index}>{children}</div>;
  }
}

export function RichTextRenderer({
  content,
}: {
  content: JSONContent | Record<string, unknown> | unknown;
}) {
  if (!content || typeof content !== "object") {
    return null;
  }

  const doc = content as JSONContent;
  if (doc.type !== "doc") {
    return null;
  }

  return <>{renderNode(doc, 0)}</>;
}
