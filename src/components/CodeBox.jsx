import clsx from "clsx";
import { forwardRef, useEffect, useState } from "react";
import { codeToHtml } from "shiki";

const DEFAULT_FONT_SIZE = 16;

const LANGUAGE_MAP = {
  html: "html",
  css: "css",
  javascript: "javascript",
  react: "jsx",
};

function hexToRgba(hex, alpha) {
  const normalized = hex.replace("#", "");
  const value =
    normalized.length === 3
      ? normalized
          .split("")
          .map((char) => char + char)
          .join("")
      : normalized.slice(0, 6);

  const r = Number.parseInt(value.slice(0, 2), 16);
  const g = Number.parseInt(value.slice(2, 4), 16);
  const b = Number.parseInt(value.slice(4, 6), 16);

  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return `rgba(54, 54, 54, ${alpha})`;
  }

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const CodeBox = forwardRef(function CodeBox({ options }, ref) {
  const showHeader = options.dots || Boolean(options.header?.trim());
  const hasCode = Boolean(options.code);
  const customWidth = Number(options.customWidth) || 0;
  const hasCustomWidth = customWidth > 0;
  const customHeight = Number(options.customHeight) || 0;
  const hasCustomHeight = customHeight > 0;
  const fontSize = Number(options.fontSize) || DEFAULT_FONT_SIZE;
  const borderWidth = Number(options.borderWidth) || 0;
  const borderAlpha = Number(options.borderColorAlpha ?? 1);
  const backgroundAlpha = Number(options.backgroundColorAlpha ?? 1);
  const showLineNumbers = Boolean(options.lineNumbers) && hasCode;
  const lineCount = hasCode ? options.code.split('\n').length : 0;
  const [highlightedCode, setHighlightedCode] = useState("");

  const codeBoxStyle = {
    fontSize: `${fontSize / DEFAULT_FONT_SIZE}rem`,
    ...(hasCustomWidth && { "--custom-width": customWidth }),
    ...(hasCustomHeight && { "--custom-height": customHeight }),
    backgroundColor: hexToRgba(options.backgroundColor ?? "#1f1f1f", backgroundAlpha),
    ...(borderWidth > 0 && {
      border: `${borderWidth / DEFAULT_FONT_SIZE}em solid ${hexToRgba(options.borderColor ?? "#363636", borderAlpha)}`,
    }),
  };

  useEffect(() => {
    if (!hasCode) {
      setHighlightedCode("");
      return;
    }

    let cancelled = false;

    codeToHtml(options.code, {
      lang: LANGUAGE_MAP[options.language] ?? "text",
      theme: options.theme ?? "dark-plus",
    })
      .then((html) => {
        if (!cancelled) setHighlightedCode(html);
      })
      .catch(() => {
        if (!cancelled) setHighlightedCode("");
      });

    return () => {
      cancelled = true;
    };
  }, [options.code, options.language, options.theme, hasCode]);

  return (
    <div
      ref={ref}
      style={codeBoxStyle}
      className={clsx("CodeBox", {
        "custom-width": hasCustomWidth,
        "custom-height": hasCustomHeight,
        "has-header": showHeader,
        "no-header": !showHeader,
        "is-empty": !hasCode && !hasCustomWidth,
        "has-line-numbers": showLineNumbers,
      })}
    >
      {showHeader && (
        <div className="header">
          {options.dots && (
            <div className="dots" aria-hidden="true">
              <span></span>
              <span></span>
              <span></span>
            </div>
          )}

          <span className="header-title">{options.header}</span>
        </div>
      )}

      <div className="code-body">
        {showLineNumbers && (
          <div className="line-numbers" aria-hidden="true">
            {Array.from({ length: lineCount }, (_, index) => (
              <span key={index} className="line-number">{index + 1}</span>
            ))}
          </div>
        )}

        <div className="code-content">
          {hasCode && highlightedCode ? (
            <div
              className="code-highlight"
              dangerouslySetInnerHTML={{ __html: highlightedCode }}
            />
          ) : (
            <pre>
              <code>{options.code}</code>
            </pre>
          )}
        </div>
      </div>
    </div>
  );
});

export default CodeBox;
