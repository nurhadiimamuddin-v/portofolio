import { getTrash } from "@/lib/cms/trash";
import Trash from "./Trash";
import Guide from "./Guide";
import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, ArrowTopRightIcon, PlusIcon, DashboardIcon, EnvelopeClosedIcon, PersonIcon, BackpackIcon,
  LayersIcon, IdCardIcon, CheckCircledIcon, CodeIcon, FileTextIcon, ReaderIcon, MixerHorizontalIcon, TrashIcon,
  QuestionMarkCircledIcon, LockClosedIcon, ChevronRightIcon, Pencil1Icon } from "@radix-ui/react-icons";
import { redirect } from "next/navigation";
import { studioUser, listAccounts } from "@/lib/blog/auth";
import { getAllPosts } from "@/lib/blog/store";
import { local, writable } from "@/lib/storage";
import { getCv } from "@/lib/cv/store";
import { getMessages } from "@/lib/cms/inbox";
import { getPortfolio } from "@/lib/cms/portfolio";
import { groups } from "@/lib/cms/model.mjs";
import { ConfirmationProvider, SignOut } from "./Confirm";
import CvEditor from "./CvEditor";
import Dashboard from "./Dashboard";
import Editor from "./Editor";
import ContentManager from "./ContentManager";
import StudioNav from "./StudioNav";
import OverviewArt from "./OverviewArt";
import Thumbnail from "./Thumbnail";
import { Inbox, Security } from "./Account";
import styles from "./controls.module.css";
import ui from "./studio.module.css";

const icons = {
  overview: DashboardIcon, messages: EnvelopeClosedIcon, profile: PersonIcon, education: BackpackIcon,
  projects: LayersIcon, careers: IdCardIcon, certifications: CheckCircledIcon, technologies: CodeIcon,
  cv: FileTextIcon, blog: ReaderIcon, blogSettings: MixerHorizontalIcon, trash: TrashIcon,
  guide: QuestionMarkCircledIcon, security: LockClosedIcon,
};

function SectionIcon({ section }) {
  const Icon = icons[section];
  return <Icon aria-hidden />;
}

const navigation = [
  ["Workspace", [
    ["overview", "Overview"], ["messages", "Inbox"],
  ]],
  ["Portfolio", [
    ["profile", "Profile & appearance"], ["education", "Education"],
    ["projects", "Projects"], ["careers", "Experience"],
    ["certifications", "Certifications"], ["technologies", "Technologies"],
    ["cv", "Curriculum Vitae"],
  ]],
  ["Blog", [
    ["blog", "Articles"], ["blogSettings", "Blog settings"],
  ]],
  ["Management", [["trash", "Trash"], ["guide", "Guide"], ["security", "Security"]]],
];
const sections = navigation.flatMap(([, items]) => items);
const urlFor = (key) => key === "overview" ? "/studio" : key === "cv" ? "/studio?edit=cv" : `/studio?tab=${key}`;

function Overview({ site, posts, messages, user }) {
  const published = posts.filter((post) => post.status === "published").length;
  const cards = [
    ["projects", "Projects", site.projects.length],
    ["certifications", "Certifications", site.certifications.length],
    ["blog", "Published articles", published],
    ["messages", "Unread messages", messages.filter((item) => !item.read).length],
  ];
  return (
    <>
      <section className={ui.welcome} aria-labelledby="welcome-title">
        <div className={ui.greeting}>
          <h1 id="welcome-title">{user.isOwner ? `Hello, ${site.profile.accent}` : "Welcome back"}<span>.</span></h1>
          <p>Manage your portfolio, articles, and messages.</p>
          <div className={ui.welcomeActions}>
            <Link className={styles.primary} href="/studio?edit=new"><PlusIcon aria-hidden />New article</Link>
            <Link className={styles.secondary} href={urlFor("profile")}><Pencil1Icon aria-hidden />Edit profile</Link>
          </div>
        </div>
        <OverviewArt projects={site.projects.length} articles={published} />
      </section>
      {!local && !process.env.CRON_SECRET && <p role="alert" className={styles.error}>Set CRON_SECRET in Vercel and redeploy to empty the trash automatically.</p>}
      <div className={ui.stats}>
        {cards.map(([key, title, total]) => (
          <Link href={urlFor(key)} key={key} data-metric={key} prefetch={false}>
            <span className={ui.metricIcon}><SectionIcon section={key} /></span>
            <ArrowTopRightIcon aria-hidden />
            <strong>{total}</strong>
            <span>{title}</span>
          </Link>
        ))}
      </div>
      <div className={ui.columns}>
        <section>
          <div className={ui.blockHeading}>
            <h2>Featured projects</h2>
            <Link href={urlFor("projects")}>Manage projects<ArrowRightIcon aria-hidden /></Link>
          </div>
          <div className={ui.worklist}>
            {site.projects.slice(0, 3).map((project) => (
              <Link key={project.id} href={urlFor("projects")} prefetch={false}>
                <Thumbnail src={project.image} width="96" height="70" />
                <div><strong>{project.name}</strong><small>{project.role}</small></div>
                <span>{project.year}</span>
              </Link>
            ))}
            {!site.projects.length && <p className={styles.hint}>Your projects will appear here.</p>}
          </div>
        </section>
        <section>
          <div className={ui.blockHeading}>
            <h2>Recent articles</h2>
            <Link href={urlFor("blog")}>All articles<ArrowRightIcon aria-hidden /></Link>
          </div>
          <div className={ui.writing}>
            {posts.slice(0, 3).map(post => (
              <Link key={post.id} href={`/studio?edit=${post.id}`} prefetch={false}>
                <Thumbnail src={post.cover} width="96" height="70" />
                <div>
                  <strong>{post.title}</strong>
                  <small data-published={post.status === "published"}>{post.status === "published" ? "Published" : "Draft"}</small>
                </div>
              </Link>
            ))}
            {!posts.length && <p className={styles.hint}>No articles yet.</p>}
          </div>
        </section>
        {messages.length > 0 && <section className={ui.recent}>
          <div className={ui.blockHeading}>
            <h2>Recent messages</h2>
            <Link href={urlFor("messages")}>View all<ArrowRightIcon aria-hidden /></Link>
          </div>
          <div className={ui.writing}>
            {messages.slice(0, 3).map(item => (
              <Link href={urlFor("messages")} key={item.id} prefetch={false}>
                <span className={ui.initial} aria-hidden>{item.name[0].toUpperCase()}</span>
                <div><strong>{item.name}</strong><small>{item.message.slice(0, 80)}</small></div>
                {!item.read && <span className={ui.unread}>Unread</span>}
              </Link>
            ))}
          </div>
        </section>}
      </div>
    </>
  );
}

async function Workspace({ query, section, user }) {
  if (section === "guide") return <Guide />;
  if (!writable) return <p role="alert">Connect a private Vercel Blob store and set BLOB_READ_WRITE_TOKEN to use Hadverse.</p>;
  if (section === "trash") return <Trash items={await getTrash()} />;
  const { edit, saved } = query;
  if (section === "security") return <Security user={user} initial={user.isOwner ? await listAccounts() : []} />;
  if (section === "cv") {
    const { data, revision } = await getCv();
    return <CvEditor initial={data} revision={revision} local={local} />;
  }
  if (section === "messages") return <Inbox messages={await getMessages()} />;
  if (section === "profile" || section === "blogSettings" || Object.hasOwn(groups, section)) {
    const site = await getPortfolio();
    return <ContentManager key={section} group={section} initial={site[section === "blogSettings" ? "profile" : section]} version={site.revision} />;
  }
  if (section === "overview") {
    const [site, posts, messages] = await Promise.all([getPortfolio(), getAllPosts(), getMessages()]);
    return <Overview user={user} site={site} posts={posts} messages={messages} />;
  }
  const posts = await getAllPosts();
  if (edit) {
    const post = posts.find((item) => item.id === edit);
    if (!post && edit !== "new") return <p>Article not found. <Link href="/studio?tab=blog">Back to articles</Link></p>;
    return <Editor key={edit} post={post} />;
  }
  const rows = posts.map(({ id, title, status, slug, cover }) => ({ id, title, status, slug, cover }));
  return <Dashboard posts={rows} saved={saved} />;
}

export default async function Admin({ searchParams }) {
  const query = await searchParams;
  const user = await studioUser().catch(() => null);
  if (!user) redirect("/studio?login=expired");
  const selected = query.edit ? (query.edit === "cv" ? "cv" : "blog") : query.tab;
  const [section, label] = sections.find(([key]) => key === selected) || sections[0];
  let content;
  try {
    content = await Workspace({ query, section, user });
  } catch (error) {
    console.error("CMS unavailable", error.name);
    content = <p role="alert">Could not load your data. Check the storage connection and reload the page.</p>;
  }
  return (
    <div className={`${styles.shell} ${ui.studio}`} data-section={section} lang="en">
      <ConfirmationProvider>
        <aside className={ui.side}>
          <Link className={ui.brand} prefetch={false} href="/studio">
            <Image className={ui.mark} alt="" width={40} height={40} src="/favicon.ico" loading="eager" />
            Hadverse
          </Link>
          <Link className={ui.mobileSite} prefetch={false} href="/" target="_blank" rel="noopener noreferrer">View site <ArrowTopRightIcon aria-hidden /></Link>
          <StudioNav key={section} label={label}>
            {navigation.map(([group, items]) => (
              <div key={group}>
                <p>{group}</p>
                {items.map(([key, title]) => (
                  <Link key={key} href={urlFor(key)} prefetch={false} aria-current={section === key ? "page" : undefined}>
                    <SectionIcon section={key} />{title}
                  </Link>
                ))}
              </div>
            ))}
          </StudioNav>
          <SignOut email={user.email} isOwner={user.isOwner} />
        </aside>
        <div className={ui.body}>
          <header className={ui.top}>
            <div><Link href="/studio" prefetch={false}>Hadverse</Link><ChevronRightIcon aria-hidden />{label}{local && <small>Local</small>}</div>
            <Link href="/" prefetch={false} target="_blank" rel="noopener noreferrer">View site <ArrowTopRightIcon aria-hidden /></Link>
          </header>
          <main className={styles.main}>{content}</main>
        </div>
      </ConfirmationProvider>
    </div>
  );
}
