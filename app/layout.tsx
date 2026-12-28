// Only the "page not found" screen uses this shell. The 5 pages of the site are complete HTML files
// in public/site, served by the rewrites in next.config.ts.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-g="day">
      <head>
        <link rel="stylesheet" href="/site/fonts.css" />
        <link rel="stylesheet" href="/site/page.css" />
        <link rel="stylesheet" href="/site/pages.css" />
      </head>
      <body className="inner">{children}</body>
    </html>
  );
}
