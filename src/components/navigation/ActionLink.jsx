import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";

function buildUrl(page, params) {
  if (!page) return "#";
  if (!params || Object.keys(params).length === 0) return createPageUrl(page);
  const usp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null) usp.set(k, String(v));
  });
  return createPageUrl(`${page}?${usp.toString()}`);
}

export default function ActionLink({ toPage, params, as = "link", children, className, onClick }) {
  const href = buildUrl(toPage, params);

  if (as === "button") {
    return (
      <button
        className={className}
        onClick={(e) => {
          if (onClick) onClick(e);
          if (!e.defaultPrevented) {
            window.location.href = href;
          }
        }}
      >
        {children}
      </button>
    );
  }

  return (
    <Link className={className} to={href} onClick={onClick}>
      {children}
    </Link>
  );
}