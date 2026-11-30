import { Compartment, EditorState } from '@codemirror/state';
import {
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import {
  HighlightStyle,
  bracketMatching,
  indentOnInput,
  syntaxHighlighting,
} from '@codemirror/language';
import { html as htmlLang } from '@codemirror/lang-html';
import { css as cssLang } from '@codemirror/lang-css';
import { javascript as jsLang } from '@codemirror/lang-javascript';
import { tags as t } from '@lezer/highlight';
import { getRenderedScheme, subscribeTheme } from '../core/theme';

export type CodeTab = 'html' | 'css' | 'js' | 'react';

const lightHighlight = HighlightStyle.define([
  { tag: [t.keyword, t.modifier, t.operatorKeyword], color: '#BE123C', fontWeight: '600' },
  { tag: [t.string, t.special(t.string), t.attributeValue], color: '#047857' },
  { tag: [t.number, t.bool, t.null, t.atom], color: '#B45309', fontWeight: '600' },
  { tag: [t.tagName, t.typeName, t.className], color: '#0369A1', fontWeight: '600' },
  { tag: [t.attributeName, t.propertyName], color: '#6D28D9' },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: '#0F766E', fontWeight: '600' },
  { tag: [t.comment], color: '#847A94', fontStyle: 'italic' },
  { tag: [t.punctuation, t.bracket], color: '#4B4358' },
]);

const darkHighlight = HighlightStyle.define([
  { tag: [t.keyword, t.modifier, t.operatorKeyword], color: '#FB7185', fontWeight: '600' },
  { tag: [t.string, t.special(t.string), t.attributeValue], color: '#6EE7B7' },
  { tag: [t.number, t.bool, t.null, t.atom], color: '#FCD34D', fontWeight: '600' },
  { tag: [t.tagName, t.typeName, t.className], color: '#7DD3FC', fontWeight: '600' },
  { tag: [t.attributeName, t.propertyName], color: '#C4B5FD' },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: '#FDBA74', fontWeight: '600' },
  { tag: [t.comment], color: '#8E84A8', fontStyle: 'italic' },
  { tag: [t.punctuation, t.bracket], color: '#D7D0E8' },
]);

function makeThemeExtension(dark: boolean) {
  return [
    EditorView.theme(
      {
        '&': {
          backgroundColor: dark ? '#181426' : '#FFFDF9',
          color: dark ? '#FAF6EE' : '#241E2E',
        },
        '.cm-content': {
          caretColor: dark ? '#FB7185' : '#E11D48',
          padding: '10px 0',
        },
        '.cm-cursor, .cm-dropCursor': {
          borderLeftColor: dark ? '#FB7185' : '#E11D48',
          borderLeftWidth: '2px',
        },
        '.cm-gutters': {
          backgroundColor: dark ? '#201B32' : '#F4EFE4',
          color: dark ? '#8E84A8' : '#7A7088',
          borderRight: dark ? '1px solid rgba(216, 196, 255, 0.14)' : '1px solid rgba(96, 72, 48, 0.14)',
        },
        '.cm-activeLineGutter': {
          backgroundColor: dark ? 'rgba(251, 113, 133, 0.16)' : '#FFE4E6',
          color: dark ? '#FDA4AF' : '#9F1239',
          fontWeight: '600',
        },
        '.cm-activeLine': {
          backgroundColor: dark ? 'rgba(251, 113, 133, 0.07)' : 'rgba(245, 158, 11, 0.09)',
        },
        '&.cm-focused .cm-selectionBackground, ::selection': {
          backgroundColor: dark ? 'rgba(251, 113, 133, 0.3)' : 'rgba(244, 63, 94, 0.18)',
        },
      },
      { dark },
    ),
    syntaxHighlighting(dark ? darkHighlight : lightHighlight),
  ];
}

function getLangExtension(tab: CodeTab) {
  switch (tab) {
    case 'html':
      return htmlLang();
    case 'css':
      return cssLang();
    case 'js':
      return jsLang();
    case 'react':
      return jsLang({ jsx: true });
  }
}

export interface CodeMirrorController {
  setTab(tab: CodeTab): void;
  setDoc(tab: CodeTab, value: string): void;
  getDoc(tab: CodeTab): string;
  destroy(): void;
}

export function mountCodeMirrorEditor(opts: {
  host: HTMLElement;
  docs: Record<CodeTab, string>;
  initialTab: CodeTab;
  onChange: (tab: CodeTab, value: string) => void;
}): CodeMirrorController {
  let activeTab: CodeTab = opts.initialTab;
  const docs: Record<CodeTab, string> = { ...opts.docs };
  const langComp = new Compartment();
  const themeComp = new Compartment();
  const readOnlyComp = new Compartment();

  let suppressNotify = false;

  const state = EditorState.create({
    doc: docs[activeTab] ?? '',
    extensions: [
      lineNumbers(),
      highlightActiveLineGutter(),
      highlightActiveLine(),
      history(),
      indentOnInput(),
      bracketMatching(),
      keymap.of([indentWithTab, ...defaultKeymap, ...historyKeymap]),
      langComp.of(getLangExtension(activeTab)),
      themeComp.of(makeThemeExtension(getRenderedScheme() === 'dark')),
      readOnlyComp.of(EditorState.readOnly.of(activeTab === 'react')),
      EditorView.updateListener.of((update) => {
        if (update.docChanged && !suppressNotify) {
          const val = update.state.doc.toString();
          docs[activeTab] = val;
          opts.onChange(activeTab, val);
        }
      }),
    ],
  });

  const view = new EditorView({
    state,
    parent: opts.host,
  });

  const unsubTheme = subscribeTheme(() => {
    view.dispatch({
      effects: themeComp.reconfigure(makeThemeExtension(getRenderedScheme() === 'dark')),
    });
  });

  return {
    setTab(tab: CodeTab) {
      if (tab === activeTab) return;
      activeTab = tab;
      suppressNotify = true;
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: docs[tab] ?? '' },
        effects: [
          langComp.reconfigure(getLangExtension(tab)),
          readOnlyComp.reconfigure(EditorState.readOnly.of(tab === 'react')),
        ],
      });
      suppressNotify = false;
    },
    setDoc(tab: CodeTab, value: string) {
      docs[tab] = value;
      if (tab === activeTab) {
        suppressNotify = true;
        view.dispatch({
          changes: { from: 0, to: view.state.doc.length, insert: value },
        });
        suppressNotify = false;
      }
    },
    getDoc(tab: CodeTab) {
      return docs[tab] ?? '';
    },
    destroy() {
      unsubTheme();
      view.destroy();
    },
  };
}
