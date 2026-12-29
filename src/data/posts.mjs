export const initialPosts = [
  {
    id: "perkenalan",
    title: "Hello from East Java",
    slug: "hello-from-east-java",
    excerpt: "I’m Hadi, a developer from Probolinggo. Let me introduce myself through two of my projects.",
    cover: "/images/east-java.jpg",
    coverAlt: "The sun rising over layers of volcanic peaks and green hills in East Java.",
    status: "published",
    publishedAt: "2026-12-29T02:00:00.000Z",
    updatedAt: "2026-12-29T02:15:00.000Z",
    body: `My full name is Nur Hadi Imamuddin, but you can call me Hadi. I’m from Probolinggo, a city on the north coast of East Java. I studied computer engineering in Jember, a little farther down the road.

If you scroll through [my projects](/#works), you’ll find a news site and a smart locker. I like seeing those two on the same page.

At Omah Berita, I helped build the editor that writers use to publish their stories. I ended up writing a few stories there myself. With i-LockGada, a button on a screen had to do something you could hear from across the room. It had to release a latch.

A screenshot leaves out some of my favorite parts of both projects. You can’t see the writer trying out three different headlines, and you certainly can’t hear the locker click.

That’s what I wanted a little space to write about here. Thanks for stopping by.`,
  },
  {
    id: "omah-berita",
    title: "My turn to hit publish",
    slug: "my-turn-to-hit-publish",
    excerpt: "I helped build the editor at Omah Berita. Then I sat down to write a headline of my own.",
    cover: "/images/omah-berita-press.jpg",
    coverAlt: "A folded copy of Omah Berita and a pencil on a red desk.",
    status: "published",
    publishedAt: "2026-12-29T01:59:00.000Z",
    updatedAt: "2026-12-29T02:15:00.000Z",
    body: `When I’m testing a news page, I can make up a headline in a few seconds. I usually want to see where the last word lands on a phone screen. Does it sit neatly on the second line, or does it spill onto a third?

At [Omah Berita](https://omahberita.com/), I worked on the site readers visit and the editor behind it. I also gathered information, checked facts, and wrote articles. Suddenly I had a very different reason to care about a single word.

Imagine a headline that reads *The road will reopen on Monday.* Now change *will* to *may*.

The two versions take up about the same space. But if you’re planning to drive that way on Monday morning, you’d probably like to know which one the reporter actually heard.

I still check how a headline wraps on a small screen. I’m just a lot more careful about which word I cut to make it fit.`,
  },
  {
    id: "i-lockgada",
    title: "Waiting for the click",
    slug: "waiting-for-the-click",
    excerpt: "On a smart locker project, my favorite part of the interface was a sound.",
    cover: "/images/locker-click.jpg",
    coverAlt: "A yellow locker door swinging open in a row of green metal lockers.",
    status: "published",
    publishedAt: "2026-12-29T01:58:00.000Z",
    updatedAt: "2026-12-29T02:15:00.000Z",
    body: `Think about the last time you unlocked a door. You probably started turning the handle as soon as you heard the click. It’s such a familiar sound that you barely notice it until it’s missing.

In 2024, I worked on [i-LockGada](https://i-lockgada.vercel.app/), a project that connected a web application to a physical locker. It gave me a good excuse to put my computer engineering classes to work.

Here’s the question I like to ask about that little stretch of time after you tap *Unlock*. When can the screen say the door is open?

The software might know it sent the request. You might hear the latch move. The door can still be sitting perfectly flush with the frame, waiting for you to pull it.

I like that you can work through the whole question with one hand on a phone and the other on a handle. It’s a pretty good reason to get up from my desk.`,
  },
];
