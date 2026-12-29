"use client";

import { useState } from "react";
import {
  HeadingIcon, FontBoldIcon, FontItalicIcon, UnderlineIcon, StrikethroughIcon,
  ListBulletIcon, Link2Icon, CodeIcon, ImageIcon, DividerHorizontalIcon,
  TextAlignLeftIcon, TextAlignCenterIcon, TextAlignRightIcon, TextAlignJustifyIcon,
  ColorWheelIcon, LineHeightIcon, DotsHorizontalIcon, QuoteIcon, Cross2Icon, ReaderIcon,
} from "@radix-ui/react-icons";
import MediaField from "./MediaField";
import { validCover } from "@/lib/blog/posts.mjs";
import admin from "./controls.module.css";
import ui from "./formatting.module.css";

const labels = {
  heading: "Heading", ink: "Text color", align: "Text alignment", spacing: "Line and paragraph spacing",
  link: "Link", photo: "Insert or edit an image", more: "More formatting",
};
const alignments = [
  ["left", "Left", TextAlignLeftIcon], ["center", "Center", TextAlignCenterIcon],
  ["right", "Right", TextAlignRightIcon], ["justify", "Justify", TextAlignJustifyIcon],
];
const initial = { src: "", alt: "", align: "center", width: "75" };
const escapeUrl = value => value.trim().replace(/[()\s"<>\\]/g, c => "%" + c.charCodeAt(0).toString(16).padStart(2, "0"));

function IconButton({ label, icon: Icon, ...props }) {
  return <button type="button" title={label} aria-label={label} {...props}><Icon aria-hidden /></button>;
}

export default function Formatting({ format, fields, currentPhoto, change, onBusy, busy }) {
  const [panel, setPanel] = useState("");
  const [color, setColor] = useState("#354ac9");
  const [link, setLink] = useState("");
  const [photo, setPhoto] = useState(initial);
  const updatePhoto = patch => setPhoto(previous => ({ ...previous, ...patch }));
  const leading = fields.leading || "1.82";
  const gap = fields.gap || "1.25";
  const editing = photo.range && fields.body.slice(...photo.range) === photo.line;

  function menu(name, Icon) {
    return <IconButton label={labels[name]} icon={Icon} aria-expanded={panel === name}
      disabled={busy} onClick={() => {
        if (name === "photo" && panel !== "photo") {
          const selected = currentPhoto();
          setPhoto(selected || (photo.range ? initial : photo));
        }
        setPanel(panel === name ? "" : name);
      }} />;
  }
  function apply(...args) {
    setPanel("");
    format(...args);
  }
  function mark(kind) {
    apply("[", "](#" + kind + ")", "Text");
  }
  function insertPhoto() {
    const alt = photo.alt.replace(/[\[\]\\]/g, "");
    const markdown = "![" + alt + "](" + escapeUrl(photo.src) + ' "' + photo.align + '-' + photo.width + '")';
    if (editing) apply(markdown, "", "", true, photo.range);
    else apply("\n\n" + markdown + "\n\n", "", "", true);
    setPhoto(initial);
  }

  return (
    <div className={ui.tools} onKeyDown={e => {
      if (e.key === "Escape" && !busy && !e.target.closest("dialog")) setPanel("");
    }}>
      <input type="hidden" name="leading" value={leading} />
      <input type="hidden" name="gap" value={gap} />
      <fieldset className={ui.bar} disabled={busy} aria-label="Article formatting">
        {menu("heading", HeadingIcon)}
        <IconButton icon={FontBoldIcon} label="Bold" onClick={() => apply("**", "**", "text")} />
        <IconButton icon={FontItalicIcon} label="Italic" onClick={() => apply("*", "*", "text")} />
        <IconButton icon={UnderlineIcon} label="Underline" onClick={() => mark("underline")} />
        {menu("ink", ColorWheelIcon)}
        <IconButton icon={ListBulletIcon} label="Bulleted list" onClick={() => apply("- ", "", "item")} />
        {menu("align", TextAlignLeftIcon)}
        {menu("spacing", LineHeightIcon)}
        {menu("link", Link2Icon)}
        {menu("photo", ImageIcon)}
        {menu("more", DotsHorizontalIcon)}
      </fieldset>
      {panel && <div className={ui.panel}>
        <div className={ui.title}>
          <strong>{labels[panel]}</strong>
          <IconButton icon={Cross2Icon} label="Close settings" disabled={busy} onClick={() => setPanel("")} />
        </div>
        {panel === "heading" && <div className={ui.options}>
          <button type="button" onClick={() => apply("## ", "", "Heading")}>H2</button>
          <button type="button" onClick={() => apply("### ", "", "Heading")}>H3</button>
        </div>}
        {panel === "ink" && <div className={ui.options}>
          <input type="color" aria-label="Choose a color" value={color} onChange={e => setColor(e.target.value)} />
          <button type="button" className={admin.primary} onClick={() => mark("ink-" + color.slice(1))}>Apply color</button>
        </div>}
        {panel === "align" && <div className={ui.options}>
          {alignments.map(([key, label, Icon]) => <IconButton key={key} label={label} icon={Icon} onClick={() => mark("align-" + key)} />)}
        </div>}
        {panel === "spacing" && <div className={ui.options}>
          <label>Line spacing<select value={leading} onChange={e => change("leading", e.target.value)}>
            {["1.25","1.5","1.75","1.82","2","2.5"].map(n => <option key={n} value={n}>{n}×</option>)}
          </select></label>
          <label>Paragraph spacing<select value={gap} onChange={e => change("gap", e.target.value)}>
            {["0","0.5","1","1.25","1.5","2","3"].map(n => <option key={n} value={n}>{n} em</option>)}
          </select></label>
        </div>}
        {panel === "link" && <div className={ui.options}>
          <label>Link URL<input placeholder="https://" value={link} onChange={e => setLink(e.target.value)} /></label>
          <button type="button" disabled={!/^https?:\/\/[^\s]+$/i.test(link.trim())}
            onClick={() => { apply("[", "](" + escapeUrl(link) + ")", "link text"); setLink(""); }}>Insert</button>
        </div>}
        {panel === "more" && <div className={ui.options}>
          <IconButton icon={StrikethroughIcon} label="Strikethrough" onClick={() => mark("strike")} />
          <button type="button" title="Numbered list" aria-label="Numbered list" onClick={() => apply("1. ", "\n\n", "Step")}>1.</button>
          <IconButton icon={QuoteIcon} label="Quote" onClick={() => apply("> ", "\n\n", "Quote")} />
          <IconButton icon={CodeIcon} label="Inline code" onClick={() => apply("`", "`", "code")} />
          <IconButton icon={ReaderIcon} label="Code block" onClick={() => apply("\n\n```\n", "\n```\n\n", "code")} />
          <IconButton icon={DividerHorizontalIcon} label="Divider" onClick={() => apply("\n\n---\n\n", "", "", true)} />
        </div>}
        {panel === "photo" && <div className={ui.photo}>
          <MediaField crop="inline" label="Article image" value={photo.src} onChange={src => updatePhoto({ src })} onBusy={onBusy} />
          <label>Image alt text<input value={photo.alt} onChange={e => updatePhoto({ alt: e.target.value })} maxLength={180} /></label>
          <div className={ui.options}>
            <label>Position<select value={photo.align} onChange={e => updatePhoto({ align: e.target.value })}>
              {alignments.slice(0, 3).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
            </select></label>
            <label>Width<select value={photo.width} onChange={e => updatePhoto({ width: e.target.value })}>
              {[25,50,75,100].map(n => <option value={n} key={n}>{n}%</option>)}
            </select></label>
            <button type="button" className={admin.primary} disabled={busy || !validCover(photo.src)} onClick={insertPhoto}>
              {editing ? "Update image" : "Insert image"}
            </button>
          </div>
        </div>}
      </div>}
    </div>
  );
}
