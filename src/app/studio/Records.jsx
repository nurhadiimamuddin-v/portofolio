"use client";

import { Children, useState } from "react";
import { MagnifyingGlassIcon, RowsIcon, ViewGridIcon, ChevronLeftIcon, ChevronRightIcon } from "@radix-ui/react-icons";
import table from "./records.module.css";

export function Search({ label, query, onChange }) {
  return (
    <div className={table.search}>
      <MagnifyingGlassIcon aria-hidden />
      <input type="search" aria-label={label} placeholder={label} value={query} onChange={e => onChange(e.target.value)} />
    </div>
  );
}

const pageSize = 9;

function Pages({ children, gallery, title, detail }) {
  const [page, setPage] = useState(0);
  const rows = Children.toArray(children);
  const pages = Math.ceil(rows.length / pageSize);
  const current = Math.min(page, pages - 1);
  const from = current * pageSize;
  const to = Math.min(from + pageSize, rows.length);

  return <>
    <table className={table.records} data-gallery={gallery} aria-label={title}>
      <thead><tr>
        <th scope="col">No.</th><th scope="col">{title}</th>
        <th scope="col">{detail}</th><th scope="col">Actions</th>
      </tr></thead>
      <tbody>{rows.slice(from, to)}</tbody>
    </table>
    <div className={table.pages}>
      <span aria-live="polite">{from + 1}–{to} of {rows.length} {rows.length === 1 ? "entry" : "entries"}</span>
      {pages > 1 && <nav aria-label="Table pages">
        <button aria-label="Previous page" disabled={!current} onClick={() => setPage(current - 1)}><ChevronLeftIcon /></button>
        {Array.from({ length: pages }, (_, i) => i).filter(i => Math.abs(current - i) <= 1).map(i =>
          <button key={i} aria-label={`Page ${i + 1}`} aria-current={current === i ? "page" : undefined}
            onClick={() => setPage(i)}>{i + 1}</button>
        )}
        <button aria-label="Next page" disabled={current + 1 >= pages} onClick={() => setPage(current + 1)}><ChevronRightIcon /></button>
      </nav>}
    </div>
  </>;
}

export function Records({ children, toolbar, title, detail, empty, query, onSearch, searchLabel, filter }) {
  const [gallery, setGallery] = useState(false);
  return (
    <div className={table.container}>
      <div className={table.toolbar}>
        {toolbar}
        <div className={table.options}>
          <Search label={searchLabel} query={query} onChange={onSearch} />
          <div className={table.switcher} role="group" aria-label="View mode">
            <button aria-label="List" title="List" aria-pressed={!gallery} onClick={() => setGallery(false)}><RowsIcon /></button>
            <button aria-label="Gallery" title="Gallery" aria-pressed={gallery} onClick={() => setGallery(true)}><ViewGridIcon /></button>
          </div>
        </div>
      </div>
      {empty ? <div className={table.empty}><MagnifyingGlassIcon aria-hidden /><p>{empty}</p></div> : (
        <Pages key={JSON.stringify([query, filter])} title={title} detail={detail} gallery={gallery}>{children}</Pages>
      )}
    </div>
  );
}
