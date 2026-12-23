import { Fragment } from "react";
import { parseChatMarkup, type ChatInline } from "../chatbot.markup";

function Inline({ nodes }: { nodes: ChatInline[] }) {
  return nodes.map((node, index) => {
    if (typeof node === "string") return node;
    const Tag = node.tag;
    return (
      <Tag key={index}>
        <Inline nodes={node.children} />
      </Tag>
    );
  });
}

/** Mensaje de Lebi con formato. `partial`: aún está llegando. */
export function ChatText({ text, partial }: { text: string; partial?: boolean }) {
  return parseChatMarkup(text, partial).map((block, index) => {
    if (block.type === "text") {
      return block.lines.map((line, lineIndex) => (
        <Fragment key={`${index}-${lineIndex}`}>
          {lineIndex > 0 && <br />}
          <Inline nodes={line} />
        </Fragment>
      ));
    }
    const items = block.items.map((item, itemIndex) => (
      <li key={itemIndex}>
        <Inline nodes={item} />
      </li>
    ));
    return block.start === undefined ? (
      <ul key={index} className="my-2 list-disc space-y-1 pl-5">{items}</ul>
    ) : (
      <ol key={index} start={block.start} className="my-2 list-decimal space-y-1 pl-5">{items}</ol>
    );
  });
}
