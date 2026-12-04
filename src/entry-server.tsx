import React from 'react';
import { renderToString } from 'react-dom/server';
import App, { PageTab } from './App';

/** Renders a route into static HTML for build-time SEO pre-rendering. */
export function render(tab: PageTab): string {
  return renderToString(
    <React.StrictMode>
      <App initialTab={tab} />
    </React.StrictMode>
  );
}
