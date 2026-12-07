import type { DefaultTheme } from "vitepress";
import { defineConfig, loadEnv } from "vitepress";
import { generateSidebar } from "vitepress-sidebar";
import { VitePWA } from "vite-plugin-pwa";
import { pwaConfig } from "./pwa.config";

// 使用 VitePress 的 loadEnv 加载环境变量
// mode: '' 会加载 .env 文件（只加载 VITE_ 开头的变量）
const env = loadEnv("", process.cwd());

type NavItem = { text: string; link: string };

const zhNav: NavItem[] = [
  { text: "首页", link: "/" },
  { text: "组件", link: "/components/" },
  { text: "Utils", link: "/utils/" },
  { text: "规范", link: "/standard/" },
  { text: "事故", link: "/incidents/" },
];

const enNav: NavItem[] = [
  { text: "Home", link: "/en/" },
  { text: "Components", link: "/en/components/" },
  { text: "Utils", link: "/en/utils/" },
  { text: "Standard", link: "/en/standard/" },
  { text: "Incidents", link: "/en/incidents/" },
];

const sidebarOptions = {
  collapsed: false,
  capitalizeFirst: true,
  useTitleFromFileHeading: true,
  useTitleFromFrontmatter: true,
  useFolderTitleFromIndexFile: true,
  hyphenToSpace: true,
  includeFolderIndexFile: true,
  debugPrint: false,
} as const;

// 根据导航生成多侧边栏：导航项变化时，左侧菜单同步变化
function buildSidebar(
  nav: NavItem[],
  documentRootPath: string,
  home: string,
  exclude: string[] = [],
): DefaultTheme.Sidebar {
  const options = {
    ...sidebarOptions,
    documentRootPath,
    excludeByGlobPattern: ["README.md", ...exclude],
  };

  const sidebars: DefaultTheme.SidebarMulti = {
    [home]: generateSidebar(options) as DefaultTheme.SidebarItem[],
  };

  for (const item of nav) {
    if (item.link === home) continue;

    const scanStartPath = item.link.slice(home.length).replace(/\/+$/, "");
    sidebars[item.link] = {
      base: item.link,
      items: generateSidebar({
        ...options,
        scanStartPath,
        resolvePath: item.link,
        rootGroupText: item.text,
        rootGroupLink: item.link,
      }) as DefaultTheme.SidebarItem[],
    };
  }

  return sidebars;
}

export default defineConfig({
  srcDir: "./src",
  base: env.VITE_BASE_URL || "/",
  lastUpdated: true,
  head: [
    ["link", { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" }],
  ],
  title: "vitepress-docs-demo",
  description: "Vitepress docs.",
  outDir: "./dist",
  vite: {
    plugins: [VitePWA(pwaConfig)],
  },
  locales: {
    root: {
      label: "简体中文",
      lang: "zh-CN",
      title: "vitepress-docs-demo",
      description: "Vitepress docs.",
      themeConfig: {
        logo: "/favicon.svg",
        lastUpdated: {
          text: "更新时间",
        },
        docFooter: {
          prev: "上一页",
          next: "下一页",
        },
        outline: {
          label: "大纲",
          level: [2, 3],
        },
        nav: zhNav,
        sidebar: buildSidebar(zhNav, "src", "/", ["en", "en/**"]),
        search: {
          provider: "local",
          options: {
            translations: {
              button: {
                buttonText: "搜索",
                buttonAriaLabel: "搜索文档",
              },
              modal: {
                noResultsText: "无法找到相关结果",
                resetButtonTitle: "清除查询条件",
                footer: {
                  selectText: "选择",
                  navigateText: "切换",
                  closeText: "关闭",
                },
              },
            },
          },
        },
        socialLinks: [
          { icon: "github", link: "https://github.com/afeiship" },
        ],
        footer: {
          message: "基于 MIT 许可发布",
          copyright: "Copyright © 2019-present afeiship",
        },
      },
    },
    en: {
      label: "English",
      lang: "en",
      title: "vitepress-docs-demo",
      description: "Vitepress docs.",
      themeConfig: {
        logo: "/favicon.svg",
        lastUpdated: {
          text: "Last updated",
        },
        docFooter: {
          prev: "Previous",
          next: "Next",
        },
        outline: {
          label: "On this page",
          level: [2, 3],
        },
        nav: enNav,
        sidebar: buildSidebar(enNav, "src/en", "/en/"),
        search: {
          provider: "local",
          options: {
            translations: {
              button: {
                buttonText: "Search",
                buttonAriaLabel: "Search documentation",
              },
              modal: {
                noResultsText: "No results for",
                resetButtonTitle: "Reset search",
                footer: {
                  selectText: "to select",
                  navigateText: "to navigate",
                  closeText: "to close",
                },
              },
            },
          },
        },
        socialLinks: [
          { icon: "github", link: "https://github.com/afeiship" },
        ],
        footer: {
          message: "Released under the MIT License.",
          copyright: "Copyright © 2019-present afeiship",
        },
      },
    },
  },
});
