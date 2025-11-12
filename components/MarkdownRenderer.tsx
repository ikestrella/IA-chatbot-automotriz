import React from 'react';

const MarkdownRenderer: React.FC<{ text: string }> = ({ text }) => {
    // A simple parser for a subset of Markdown:
    // 1. Bold: *text* -> <strong>text</strong>
    // 2. Lists: - item -> <li>item</li> (wrapped in <ul>)
    // 3. Newlines -> <br />
    const html = text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Handles **bold**
        .replace(/\*(.*?)\*/g, '<strong>$1</strong>')   // Handles *bold*
        .replace(/^- (.*?)(\n|$)/gm, '<li>$1</li>') // List items starting with '-'
        .replace(/(<li>.*<\/li>)/gs, '<ul class="list-disc list-inside my-2 pl-2">$1</ul>') // Wrap lists
        .replace(/\n/g, '<br />');

    // Clean up potential bad replacements, like a <br> inside a list structure
    const finalHtml = html
      .replace(/<br \s*\/?><li>/g, '<li>')
      .replace(/<\/li><br \s*\/?>/g, '</li>')
      .replace(/<\/ul><br \s*\/?>/g, '</ul>');

    return (
        <div className="text-sm whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: finalHtml }} />
    );
};

export default MarkdownRenderer;
