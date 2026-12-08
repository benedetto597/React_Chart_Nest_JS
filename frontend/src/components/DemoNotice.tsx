import React from 'react';

export function DemoNotice() {
  return (
    <div className="demo-notice" role="note" aria-label="Public demo notice">
      <p className="demo-notice-text">
        Public demo with synthetic data: visitor entries are shared and expire.
        Don&apos;t enter personal information.
      </p>
      <a
        className="demo-notice-link"
        href="https://github.com/benedetto597/React_Chart_Nest_JS"
        target="_blank"
        rel="noopener noreferrer"
      >
        View source on GitHub
      </a>
    </div>
  );
}
