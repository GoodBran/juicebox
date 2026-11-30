import { html, type TemplateResult } from 'lit-html';

/**
 * Safely render lightweight inline markdown (`code`, **bold**, *italic*) as lit-html fragments,
 * supporting nested `code` inside **bold** without raw HTML injection.
 */
export function renderRichText(text: string): Array<string | TemplateResult> {
  const parts: Array<string | TemplateResult> = [];
  const regex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('`')) {
      parts.push(html`<code class="ww-inline-code">${token.slice(1, -1)}</code>`);
    } else if (token.startsWith('**')) {
      parts.push(html`<strong style="color: var(--nb-ink);">${renderRichText(token.slice(2, -2))}</strong>`);
    } else if (token.startsWith('*')) {
      parts.push(html`<em>${renderRichText(token.slice(1, -1))}</em>`);
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}
