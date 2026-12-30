import Link from "next/link";
import { ChevronDownIcon } from "@radix-ui/react-icons";
import styles from "./studio.module.css";

const topics = [
  ["overview", "Getting started with Hadverse", "/studio", [
    "Choose a number on the overview to open your projects, certifications, articles, or inbox. On a phone, tap the section name below Hadverse to open the menu.",
    "The Local label means changes are saved on this computer. Your Vercel deployment uses separate storage. Choose View site to check your changes in a new tab.",
    "Use List or Gallery beside the search box to change the layout. The arrows at the bottom let you move between pages. Save your work before switching sections.",
  ]],
  ["profile", "Profile, headings, navigation, and contact details", "/studio?tab=profile", [
    "Use the shortcuts above the form to jump between sections. Edit your name, greeting, logo, introduction, headings, menu labels, and search description. The homepage and Hadverse share the same logo.",
    "Add a contact email and HTTPS links to your social profiles. Customize the contact form labels and send button text. Complete the required fields marked with an asterisk and choose Save changes. Cancel restores the last saved values. Edit the blog header in Blog settings.",
  ]],
  ["portfolio", "Education, projects, experience, certifications, and technologies", "/studio?tab=projects", [
    "Open a section and choose Add to create an entry. Use the pencil to edit, the arrows to reorder, or the trash icon to delete. Search filters the list you see. The arrows move entries in the complete portfolio.",
    "For education, enter your school, program, dates, and logo. In Experience, add your position, company, and dates. Use a square or wide company logo and a separate image for the certificate preview. Choose the first or second row for each technology and use a square icon.",
    "For projects, add a name, year, short description, and optional link. Images appear in a 4:3 frame. Certificates can include a preview image and a PDF or credential link. Cards shorten long descriptions without changing the saved text.",
    "In Certifications, choose a card gradient or set a custom color with the picker or a six-digit hex code. Select Use default to restore the issuer color. Choose Save changes to apply it to that certificate.",
  ]],
  ["media", "Uploading images and PDFs", "/studio?tab=certifications", [
    "Choose Upload file or paste a direct HTTPS URL. Use JPG, PNG, or WebP files up to 4 MB each. You can also upload PDFs in Experience and Certifications. Wait for the upload to finish before saving.",
    "Use a landscape 16:9 image for article covers. Project images, school logos, and certificates fit inside their frames without cropping.",
    "Anyone with the URL can open an uploaded file, including images in drafts. Keep private files off the site. Deleting an entry leaves its files available for other entries.",
  ]],
  ["articles", "Writing, saving, and publishing articles", "/studio?edit=new", [
    "Choose New article, enter a title, and select Save draft to keep it private. The slug is the part of the address after /blog/. Leave it blank to generate it from the title, or use lowercase letters, numbers, and hyphens. Changing the slug breaks existing links.",
    "Add a summary and body before publishing. Choose a cover or upload your own. Add alt text if the image conveys information. Choose Preview to see the public layout, then Continue writing to return to the editor.",
    "Publish puts a new article at the top of the blog. Updating an article keeps its position. Move to drafts hides it from readers. Delete article moves it to Trash.",
    "Use the up and down arrows in Articles to change the order. Choose Published to move articles without moving drafts. Search keeps the position numbers and arrows from the selected tab.",
  ]],
  ["format", "Formatting, colors, alignment, and spacing", "/studio?edit=new", [
    "Select text and choose Bold (Ctrl+B), Italic (Ctrl+I), Underline, or Strikethrough. On a Mac, use Command. The editor shows Markdown marks. For example, **important** appears in bold in the preview.",
    "Hover over a tool to see its name. For colored text, select a phrase, open Text color, and choose Apply color. Use a dark color on white. Text alignment controls paragraph alignment.",
    "Use Heading for subheadings, the list icon for bullets, and Link for a selected phrase. More formatting includes quotes, numbered lists, strikethrough, code, and dividers.",
    "Press Enter twice for a new paragraph. End a line with two spaces and press Enter for a line break. Line spacing of 1.5× sets the line height to one and a half times the font size. Paragraph spacing of 1 em adds a gap equal to the font size. Both apply to the entire article.",
  ]],
  ["images", "Adding and cropping images in an article", "/studio?edit=new", [
    "Place the cursor in the article and open the image tool. Upload a file or paste an HTTPS URL. Add alt text, choose a position, and set the width to 25%, 50%, 75%, or 100% of the column.",
    "Drag the image inside the frame and adjust Zoom. Covers use a 16:9 frame. Inline images support original, square, landscape, and portrait proportions. Choose Apply to upload the crop or Use original to keep the full image.",
    "To crop again, select Crop below the image URL. To edit an existing image, click its Markdown line, open the image tool, and choose Update image after editing. If the host blocks cropping, upload a local file.",
    "Insert image places the image on its own line. Check the result in Preview. Cut and paste the entire image line to move it, or delete the line to remove it.",
  ]],
  ["blog", "Blog settings and Read next", "/studio?tab=blogSettings", [
    "Build your title from an opening, highlighted text, and an ending. For example, in Notes on design and code, highlight just design. Leave the highlight blank for a plain title. The description appears below it.",
    "The homepage shows the first three published articles by default. Choose any number from 0 to 12. The blog lists all published articles and shows search when more than one is available.",
    "Read next follows the order in Articles and wraps from the last article to the first. It skips drafts and the current article. Set the count from 0 to 6 and customize the heading. Set the count to 0 to hide it.",
  ]],
  ["cv", "Editing and publishing your CV", "/studio?edit=cv", [
    "Your CV is separate from the homepage. Enter your personal details, then open a section. Use Text only for a summary or skills. Use List for education, experience, and certifications. Choose Add entry to expand a list.",
    "Use the arrows to reorder sections and entries. Remove all entries to switch back to text only. You can have up to 20 sections, 30 entries per section, and 12 PDF pages. Use characters supported by Helvetica.",
    "New CV clears the editor. Choose Preview PDF, then Publish CV. All fields will appear at /cv and /cv/pdf. Unpublished changes stay in this tab. You can restore the previous public version from Trash.",
  ]],
  ["messages", "Reading and replying to messages", "/studio?tab=messages", [
    "Search by name, email, or message. Opening a message marks it as read. Choose Mark as unread for follow-up. Reply by email opens your email app, where you can write and send your reply.",
    "Gmail notifications are optional. With storage connected, messages reach your inbox even if an email notification fails.",
  ]],
  ["trash", "Restoring items within 30 days", "/studio?tab=trash", [
    "Choose Restore before the deadline shown in Jakarta time (UTC+7). Articles return with their previous status. If another article uses the same slug, change that article’s slug first. Restoring a CV replaces the entire public CV and saves the version it replaces.",
    "Items cannot be restored after 30 days. Scheduled cleanup removes expired records from storage. Uploaded files and backups are kept separately.",
  ]],
  ["security", "Verification codes, Cloudflare, and Google accounts", "/studio?tab=security", [
    "Open /studio and stay in the same browser. Each visit while signed out starts a new sign-in. Enter six digits from Google Authenticator. Hadverse checks the code automatically after Cloudflare verification. Sign in with the matching Google account within five minutes.",
    "Codes change every 30 seconds. If a code fails, check that your phone sets the time automatically. After five failed attempts, wait five minutes.",
    "The owner can open Security, enter a Google email address, and choose Add account. Ask the editor to scan the QR code privately with Google Authenticator. It appears only once.",
    "If an editor loses a device or misses the QR code, revoke access and add the account again. Revoking access ends that account’s sessions immediately. See STUDIO-LOGIN.md for owner recovery instructions.",
    "Sessions last eight hours. Sign out when you finish. If your session expires while editing, sign in again in a new tab before saving your work.",
  ]],
];

export default function Guide() {
  return (
    <div className={styles.guide}>
      <h1>Hadverse guide</h1>
      <p>Choose a topic for instructions. Editor links open in a new tab.</p>
      {topics.map(([id, title, href, paragraphs]) => (
        <details key={id} id={id} open={id === "articles"}>
          <summary>{title}<ChevronDownIcon aria-hidden /></summary>
          {paragraphs.map(text => <p key={text}>{text}</p>)}
          <Link href={href} prefetch={false} target="_blank" rel="noopener noreferrer">Open in Hadverse ↗</Link>
        </details>
      ))}
    </div>
  );
}
