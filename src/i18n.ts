export const LANGS = ["en", "vi"] as const;
export type Lang = (typeof LANGS)[number];

export const isLang = (v: unknown): v is Lang => LANGS.includes(v as Lang);

/** Every string on the site, in both languages. Placeholder copy is marked TODO. */
export const dict = {
  en: {
    nav: { about: "About", works: "Works", blog: "Blog", uses: "Uses" },
    hello: "Hello, I'm a developer based in Vietnam!",
    role: "Software engineer",
    tagline: "building tools for one user\u00a0(me)",
    sections: {
      bio: "Bio",
      bioText: "TODO: a short paragraph about who you are, what you build and what you care about.",
      experience: "Experience",
      experienceItems: [
        ["TODO", "Your first role"],
        ["TODO", "Your current role"],
      ],
      love: "I ♥",
      loveText: "Coffee, TODO, TODO",
      web: "On the web",
    },
    works: { title: "Works", empty: "Projects are coming soon." },
    blog: { title: "Blog", empty: "No posts yet. Check back later!" },
    uses: { title: "Uses", empty: "My setup list is on its way." },
    cta: { works: "See works", blog: "Read the blog" },
    avatar: "Hung Tran's voxel avatar",
    toggleTheme: "Toggle dark mode",
    footer: "All rights reserved.",
    brewed: "Brewed in Vietnam",
    loading: "Brewing…",
    meta: {
      description:
        "Hung Tran, a software engineer in Vietnam. Projects, notes and the tools I use, served from a little voxel coffee shop.",
      imageAlt: "Hung Tran at a laptop in a cosy voxel coffee shop",
    },
  },
  vi: {
    nav: { about: "Giới thiệu", works: "Dự án", blog: "Blog", uses: "Đồ dùng" },
    hello: "Xin chào, tôi là một developer ở Việt Nam!",
    role: "Kỹ sư phần mềm",
    tagline: "làm công cụ cho đúng một người dùng\u00a0(là\u00a0tôi)",
    sections: {
      bio: "Tiểu sử",
      bioText: "TODO: một đoạn ngắn về bạn, bạn làm gì và quan tâm điều gì.",
      experience: "Kinh nghiệm",
      experienceItems: [
        ["TODO", "Công việc đầu tiên"],
        ["TODO", "Công việc hiện tại"],
      ],
      love: "Tôi ♥",
      loveText: "Cà phê, TODO, TODO",
      web: "Trên mạng",
    },
    works: { title: "Dự án", empty: "Các dự án sẽ sớm được cập nhật." },
    blog: { title: "Blog", empty: "Chưa có bài viết nào. Hẹn bạn lần sau nhé!" },
    uses: { title: "Đồ dùng", empty: "Danh sách đồ nghề đang được chuẩn bị." },
    cta: { works: "Xem dự án", blog: "Đọc blog" },
    avatar: "Avatar voxel của Hung Tran",
    toggleTheme: "Bật/tắt chế độ tối",
    footer: "Bảo lưu mọi quyền.",
    brewed: "Pha tại Việt Nam",
    loading: "Đang pha…",
    meta: {
      description:
        "Hung Tran, kỹ sư phần mềm ở Việt Nam. Dự án, ghi chép và đồ nghề tôi dùng, phục vụ từ một quán cà phê voxel nhỏ.",
      imageAlt: "Hung Tran ngồi bên laptop trong một quán cà phê voxel ấm cúng",
    },
  },
} satisfies Record<Lang, unknown>;

export const t = (lang: Lang) => dict[lang];

/** Social links: fill in later. An empty href renders as "coming soon". */
export const SOCIALS: { label: string; href: string }[] = [
  { label: "GitHub", href: "https://github.com/hungtrd" },
  { label: "LinkedIn", href: "" },
  { label: "Email", href: "" },
];
