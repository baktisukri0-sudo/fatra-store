const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const renderWhatsAppText = (text: string): string => {
  const codeSegments: string[] = [];
  let output = escapeHtml(text);

  const protectCode = (content: string, className: string): string => {
    const index =
      codeSegments.push(`<code class="${className}">${content}</code>`) - 1;
    return `\u0000CODE${index}\u0000`;
  };

  output = output.replace(/```([\s\S]+?)```/g, (_match, content: string) =>
    protectCode(content, 'wa-code wa-code-block'),
  );
  output = output.replace(/`([^`\n]+)`/g, (_match, content: string) =>
    protectCode(content, 'wa-code'),
  );
  output = output.replace(/\*([^*\n]+)\*/g, '<strong>$1</strong>');
  output = output.replace(/_([^_\n]+)_/g, '<em>$1</em>');
  output = output.replace(/~([^~\n]+)~/g, '<s>$1</s>');
  output = output.replace(
    /\u0000CODE(\d+)\u0000/g,
    (_match, index: string) => codeSegments[Number(index)] ?? '',
  );

  return output;
};
