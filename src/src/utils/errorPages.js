const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function page({ title, code, heading, body }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex">
<title>skinnk — ${title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;600&family=Geist+Mono:wght@400&display=swap" rel="stylesheet">
<style>
:root{--bg:#fff;--ink:#0a0a0a;--ink2:#525252;--ink3:#a3a3a3;--line:#ebebeb;color-scheme:light}
@media(prefers-color-scheme:dark){:root{--bg:#000;--ink:#ededed;--ink2:#a1a1a1;--ink3:#5e5e5e;--line:#1f1f1f;color-scheme:dark}}
*{margin:0;padding:0;box-sizing:border-box}
body{min-height:100vh;background:var(--bg);color:var(--ink);font:16px/1.55 Geist,ui-sans-serif,system-ui,sans-serif;display:grid;place-items:center;text-align:center;padding:24px;-webkit-font-smoothing:antialiased}
body::before{content:"";position:fixed;inset:0;background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:64px 64px;mask-image:radial-gradient(ellipse 50% 50% at 50% 50%,#000,transparent 70%);-webkit-mask-image:radial-gradient(ellipse 50% 50% at 50% 50%,#000,transparent 70%);z-index:-1}
main{max-width:440px}
.code{font:400 13px "Geist Mono",ui-monospace,monospace;color:var(--ink3);border:1px solid var(--line);border-radius:99px;padding:2px 10px;display:inline-block;margin-bottom:24px;background:var(--bg)}
h1{font-size:clamp(36px,8vw,56px);line-height:1;letter-spacing:-.05em;font-weight:600;margin-bottom:16px}
p{color:var(--ink2);margin-bottom:32px}
.slug{font-family:"Geist Mono",ui-monospace,monospace;color:var(--ink)}
a{display:inline-flex;align-items:center;height:44px;padding:0 20px;border-radius:9px;background:var(--ink);color:var(--bg);text-decoration:none;font-weight:500;font-size:14px;transition:opacity .15s}
a:hover{opacity:.85}
</style>
</head>
<body>
<main>
<span class="code">${code}</span>
<h1>${heading}</h1>
<p>${body}</p>
<a href="/">Make your own link</a>
</main>
</body>
</html>`;
}

function deadLinkPage(slug) {
  return page({
    title: "link not found",
    code: "404",
    heading: "Link not found.",
    body: `<span class="slug">/${escapeHtml(slug)}</span> doesn't exist. it either never did, or someone deleted it. either way, it's not coming back.`,
  });
}

function expiredLinkPage(slug) {
  return page({
    title: "link expired",
    code: "410",
    heading: "This link expired.",
    body: `<span class="slug">/${escapeHtml(slug)}</span> had a good run but its time is up. like milk, but sadder.`,
  });
}

module.exports = { deadLinkPage, expiredLinkPage };
