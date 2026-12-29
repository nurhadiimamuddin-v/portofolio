import { getTrash } from "@/lib/cms/trash";
import Trash from "./Trash";
import Guide from "./Guide";
import Link from "next/link";
import { ArrowTopRightIcon, PlusIcon, DashboardIcon, EnvelopeClosedIcon, PersonIcon, BackpackIcon,
  LayersIcon, IdCardIcon, CheckCircledIcon, CodeIcon, FileTextIcon, ReaderIcon, MixerHorizontalIcon, TrashIcon,
  QuestionMarkCircledIcon, LockClosedIcon, ChevronRightIcon, Pencil1Icon } from "@radix-ui/react-icons";
import { studioUser, loginStep, listAccounts } from "@/lib/blog/auth";
import { getAllPosts } from "@/lib/blog/store";
import { local, writable } from "@/lib/storage";
import { getCv } from "@/lib/cv/store";
import { getMessages } from "@/lib/cms/inbox";
import { getPortfolio } from "@/lib/cms/portfolio";
import { groups } from "@/lib/cms/model.mjs";
import { ConfirmationProvider, SignOut } from "./Confirm";
import CvEditor from "./CvEditor";
import Login from "./Login";
import Dashboard from "./Dashboard";
import Editor from "./Editor";
import ContentManager from "./ContentManager";
import StudioNav from "./StudioNav";
import Thumbnail from "./Thumbnail";
import { Inbox, Security } from "./Account";
import styles from "./controls.module.css";
import ui from "./studio.module.css";

export const metadata = { title: "Studio | Nur Hadi Imamuddin", robots: { index: false, follow: false } };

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
  ["Ruang kerja", [
    ["overview", "Ringkasan"], ["messages", "Pesan"],
  ]],
  ["Portofolio", [
    ["profile", "Profil & tampilan"], ["education", "Pendidikan"],
    ["projects", "Proyek"], ["careers", "Karier"],
    ["certifications", "Sertifikasi"], ["technologies", "Teknologi"],
    ["cv", "Curriculum Vitae"],
  ]],
  ["Blog", [
    ["blog", "Artikel"], ["blogSettings", "Tampilan blog"],
  ]],
  ["Pengelolaan", [["trash", "Sampah"], ["guide", "Panduan"], ["security", "Keamanan"]]],
];
const sections = navigation.flatMap(([, items]) => items);
const urlFor = (key) => key === "overview" ? "/studio" : key === "cv" ? "/studio?edit=cv" : `/studio?tab=${key}`;

function Overview({ site, posts, messages, user }) {
  const cards = [
    ["projects", "Proyek", site.projects.length],
    ["certifications", "Sertifikasi", site.certifications.length],
    ["blog", "Artikel terbit", posts.filter((post) => post.status === "published").length],
    ["messages", "Pesan baru", messages.filter((item) => !item.read).length],
  ];
  return (
    <>
      <section className={ui.welcome}>
        <div>
          <h1>{user.isOwner ? <>Halo, <span>{site.profile.accent}.</span></> : "Selamat datang."}</h1>
          <p>Kelola portofolio, artikel, dan pesan Anda.</p>
        </div>
        <div className={styles.controls}>
          <Link href={urlFor("profile")} className={styles.secondary}><Pencil1Icon aria-hidden />Edit profil</Link>
          <Link href="/studio?edit=new" className={styles.primary}><PlusIcon aria-hidden /> Tulis artikel</Link>
        </div>
      </section>
      {!local && !process.env.CRON_SECRET && <p role="alert" className={styles.error}>Atur CRON_SECRET di Vercel dan deploy ulang agar Sampah dibersihkan otomatis.</p>}
      <div className={ui.stats}>
        {cards.map(([key, title, total]) => (
          <Link href={urlFor(key)} key={key} prefetch={false}>
            <span className={ui.metricIcon}><SectionIcon section={key} /></span>
            <ArrowTopRightIcon aria-hidden />
            <span>{title}</span>
            <strong>{total}</strong>
          </Link>
        ))}
      </div>
      <div className={ui.columns}>
        <section>
          <div className={ui.blockHeading}>
            <h2>Proyek pilihan</h2>
            <Link href={urlFor("projects")}>Kelola proyek</Link>
          </div>
          <div className={ui.worklist}>
            {site.projects.slice(0, 3).map((project) => (
              <Link key={project.id} href={urlFor("projects")} prefetch={false}>
                <Thumbnail src={project.image} width="96" height="70" />
                <div><strong>{project.name}</strong><small>{project.role}</small></div>
                <span>{project.year}</span>
              </Link>
            ))}
            {!site.projects.length && <p className={styles.hint}>Proyek yang ditambahkan akan tampil di sini.</p>}
          </div>
        </section>
        <section>
          <div className={ui.blockHeading}>
            <h2>Artikel terakhir</h2>
            <Link href={urlFor("blog")}>Semua artikel</Link>
          </div>
          <div className={ui.writing}>
            {posts.slice(0, 3).map(post => (
              <Link key={post.id} href={`/studio?edit=${post.id}`} prefetch={false}>
                <Thumbnail src={post.cover} width="96" height="70" />
                <div><small data-published={post.status === "published"}>{post.status === "published" ? "Terbit" : "Draf"}</small>
                  <strong>{post.title}</strong></div>
              </Link>
            ))}
            {!posts.length && <p className={styles.hint}>Belum ada artikel.</p>}
          </div>
        </section>
        {messages.length > 0 && <section className={ui.recent}>
          <div className={ui.blockHeading}>
            <h2>Pesan terbaru</h2>
            <Link href={urlFor("messages")}>Lihat semua</Link>
          </div>
          <div className={ui.writing}>
            {messages.slice(0, 3).map(item => (
              <Link href={urlFor("messages")} key={item.id} prefetch={false}>
                <div><strong>{item.name}</strong><small>{item.message.slice(0, 80)}</small></div>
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
  if (!writable) return <p role="alert">Hubungkan Vercel Blob privat dan atur BLOB_READ_WRITE_TOKEN untuk menggunakan CMS.</p>;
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
    if (!post && edit !== "new") return <p>Artikel tidak ditemukan. <Link href="/studio?tab=blog">Kembali ke artikel</Link></p>;
    return <Editor key={edit} post={post} />;
  }
  const rows = posts.map(({ id, title, status, slug, cover }) => ({ id, title, status, slug, cover }));
  return <Dashboard posts={rows} saved={saved} />;
}

export default async function Admin({ searchParams }) {
  const query = await searchParams;
  let user;
  try {
    user = await studioUser();
    if (!user) {
      const step = await loginStep();
      return <Login key={step.nonce || "otp"} step={step} reason={query.login} />;
    }
  } catch {
    return <Login step={{ unavailable: true }} />;
  }
  const selected = query.edit ? (query.edit === "cv" ? "cv" : "blog") : query.tab;
  const [section, label] = sections.find(([key]) => key === selected) || sections[0];
  let content;
  try {
    content = await Workspace({ query, section, user });
  } catch (error) {
    console.error("CMS unavailable", error.name);
    content = <p role="alert">Data belum dapat dimuat. Periksa penyimpanan dan muat ulang halaman.</p>;
  }
  return (
    <div className={`${styles.shell} ${ui.studio}`} data-section={section} lang="id">
      <ConfirmationProvider>
        <aside className={ui.side}>
          <Link className={ui.brand} prefetch={false} href="/studio"><span className={ui.mark} aria-hidden>H</span>Hadi Studio</Link>
          <Link className={ui.mobileSite} prefetch={false} href="/" target="_blank" rel="noopener noreferrer">Lihat situs <ArrowTopRightIcon aria-hidden /></Link>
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
            <div><Link href="/studio" prefetch={false}>Studio</Link><ChevronRightIcon aria-hidden />{label}{local && <small>Lokal</small>}</div>
            <Link href="/" prefetch={false} target="_blank" rel="noopener noreferrer">Lihat situs <ArrowTopRightIcon aria-hidden /></Link>
          </header>
          <main className={styles.main}>{content}</main>
        </div>
      </ConfirmationProvider>
    </div>
  );
}
