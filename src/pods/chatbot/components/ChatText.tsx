import { Fragment } from "react";
import Link from "next/link";
import { parseChatMarkup, type ChatInline } from "../chatbot.markup";

function Inline({ nodes, onLinkOpen }: { nodes: ChatInline[]; onLinkOpen?: () => void }) {
  return nodes.map((node, index) => {
    if (typeof node === "string") return node;
    const children = <Inline nodes={node.children} onLinkOpen={onLinkOpen} />;
    if (node.tag === "a") {
      return (
        // `py-3.5`: 44 px de alto para el dedo; en un elemento en línea no separa los renglones.
        <Link key={index} href={node.href} onNavigate={onLinkOpen} className="py-3.5 font-medium underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-foreground">
          {children}
        </Link>
      );
    }
    const Tag = node.tag;
    return <Tag key={index}>{children}</Tag>;
  });
}

// Los elementos con enlaces, más separados: que el alto de uno no pise el de otro.
const LIST = "my-2 space-y-1 pl-5 [&>li:has(a)]:py-2.5";

interface ChatTextProps {
  text: string;
  /** Puede acabar con una marca a medias. */
  partial?: boolean;
  /** Se ha pulsado un enlace que abre otra página detrás del chat. */
  onLinkOpen?: () => void;
}

/** Mensaje de Lebi con formato. */
export function ChatText({ text, partial, onLinkOpen }: ChatTextProps) {
  return parseChatMarkup(text, partial).map((block, index) => {
    if (block.type === "text") {
      return block.lines.map((line, lineIndex) => (
        <Fragment key={`${index}-${lineIndex}`}>
          {lineIndex > 0 && <br />}
          <Inline nodes={line} onLinkOpen={onLinkOpen} />
        </Fragment>
      ));
    }
    const items = block.items.map((item, itemIndex) => (
      <li key={itemIndex}>
        <Inline nodes={item} onLinkOpen={onLinkOpen} />
      </li>
    ));
    return block.start === undefined ? (
      <ul key={index} className={`list-disc ${LIST}`}>{items}</ul>
    ) : (
      <ol key={index} start={block.start} className={`list-decimal ${LIST}`}>{items}</ol>
    );
  });
}
