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
  { tag: [t.keyword, t.modifier, t.operatorKeyword], color: '#C81E6E', fontWeight: '700' },
  { tag: [t.string, t.special(t.string), t.attributeValue], color: '#0A7A42' },
  { tag: [t.number, t.bool, t.null, t.atom], color: '#C74A00', fontWeight: '700' },
  { tag: [t.tagName, t.typeName, t.className], color: '#1D3AE5', fontWeight: '700' },
  { tag: [t.attributeName, t.propertyName], color: '#6E28D9' },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: '#006E8A', fontWeight: '700' },
  { tag: [t.comment], color: '#6B7088', fontStyle: 'italic' },
  { tag: [t.punctuation, t.bracket], color: '#33364A' },
]);

const darkHighlight = HighlightStyle.define([
  { tag: [t.keyword, t.modifier, t.operatorKeyword], color: '#FF5FA2', fontWeight: '700' },
  { tag: [t.string, t.special(t.string), t.attributeValue], color: '#38F296' },
  { tag: [t.number, t.bool, t.null, t.atom], color: '#FFE500', fontWeight: '700' },
  { tag: [t.tagName, t.typeName, t.className], color: '#00E5FF', fontWeight: '700' },
  { tag: [t.attributeName, t.propertyName], color: '#C4A1FF' },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: '#FF9852', fontWeight: '700' },
  { tag: [t.comment], color: '#828AA8', fontStyle: 'italic' },
  { tag: [t.punctuation, t.bracket], color: '#D0D5EA' },
]);

function makeThemeExtension(dark: boolean) {
  return [
    EditorView.theme(
      {
        '&': {
          backgroundColor: dark ? '#141826' : '#FFFDF8',
          color: dark ? '#FAF7EE' : '#111111',
        },
        '.cm-content': {
          caretColor: dark ? '#FFE500' : '#FF3D8B',
          padding: '10px 0',
        },
        '.cm-cursor, .cm-dropCursor': {
          borderLeftColor: dark ? '#FFE500' : '#FF3D8B',
          borderLeftWidth: '2.5px',
        },
        '.cm-gutters': {
          backgroundColor: dark ? '#1B2033' : '#F3EEDB',
          color: dark ? '#8C95B5' : '#575B70',
          borderRight: dark ? '2px solid #394060' : '2px solid #111111',
        },
        '.cm-activeLineGutter': {
          backgroundColor: dark ? '#2A3150' : '#FFE500',
          color: dark ? '#FFE500' : '#111111',
          fontWeight: '700',
        },
        '.cm-activeLine': {
          backgroundColor: dark ? 'rgba(0, 229, 255, 0.08)' : 'rgba(255, 229, 0, 0.18)',
        },
        '&.cm-focused .cm-selectionBackground, ::selection': {
          backgroundColor: dark ? 'rgba(255, 61, 139, 0.35)' : 'rgba(0, 229, 255, 0.35)',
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
