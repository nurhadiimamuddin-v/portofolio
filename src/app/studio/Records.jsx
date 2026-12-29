"use client";

import { Children, useState } from "react";
import { MagnifyingGlassIcon, RowsIcon, ViewGridIcon, ChevronLeftIcon, ChevronRightIcon, ArrowUpIcon, ArrowDownIcon } from "@radix-ui/react-icons";
import table from "./records.module.css";

export function MoveButtons({ name, items, index, busy, onMove }) {
  return <>
    <button type="button" disabled={busy || index === 0} aria-label={`Move ${name} up`} title="Move up"
      onClick={() => onMove("up", items[index - 1].id)}><ArrowUpIcon aria-hidden /></button>
    <button type="button" disabled={busy || index === items.length - 1} aria-label={`Move ${name} down`} title="Move down"
      onClick={() => onMove("down", items[index + 1].id)}><ArrowDownIcon aria-hidden /></button>
  </>;
}

export function Search({ label, query, onChange }) {
  return (
    <div className={table.search}>
      <MagnifyingGlassIcon aria-hidden />
      <input type="search" aria-label={label} placeholder={label} value={query} onChange={e => onChange(e.target.value)} />
    </div>
  );
}

function Pages({ children, gallery, title, detail, pageSize, onPageSize }) {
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
      <div className={table.summary}>
        <span aria-live="polite">{from + 1}–{to} of {rows.length} {rows.length === 1 ? "entry" : "entries"}</span>
        {rows.length > 9 && <label>Rows per page
          <select value={pageSize} onChange={event => onPageSize(Number(event.target.value))}>
            {[9, 18, 36].map(size => <option key={size} value={size}>{size}</option>)}
          </select>
        </label>}
      </div>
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
  const [pageSize, setPageSize] = useState(9);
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
        <Pages key={JSON.stringify([query, filter, pageSize])} title={title} detail={detail} gallery={gallery}
          pageSize={pageSize} onPageSize={setPageSize}>{children}</Pages>
      )}
    </div>
  );
}
