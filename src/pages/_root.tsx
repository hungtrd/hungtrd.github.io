import type { ReactNode } from "react";

// Dark by default; light only after the visitor picks it with the toggle.
// Runs before paint so the saved choice never flashes.
const themeScript = `(function(){try{if(localStorage.getItem('theme')==='light')document.documentElement.classList.remove('dark')}catch(e){}})()`;

// `/` has no content of its own; redirect before first paint so visitors
// never see the placeholder page, EN header flash, or duplicate scene load.
const redirectScript = `(function(){try{if(location.pathname!=='/')return;var s;try{s=localStorage.getItem('lang')}catch(e){}var l=s||(navigator.language&&navigator.language.toLowerCase().startsWith('vi')?'vi':'en');document.documentElement.style.visibility='hidden';location.replace('/'+(l==='vi'?'vi':'en')+'/'+location.search+location.hash)}catch(e){document.documentElement.style.visibility=''}})()`;

export default async function RootElement({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script dangerouslySetInnerHTML={{ __html: redirectScript }} />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;800&family=Pixelify+Sans:wght@500;700&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

export const getConfig = async () => ({ render: "static" }) as const;
