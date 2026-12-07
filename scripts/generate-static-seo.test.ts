import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { renderStaticSeoHtml } from "./generate-static-seo";

const baseHtml = `<!doctype html><html><head>
<title>Default title</title>
<meta name="robots" content="index, follow" />
<meta property="og:title" content="Default" />
<meta property="og:description" content="Default" />
<meta property="og:type" content="website" />
<meta property="og:url" content="https://www.viasetu.com/" />
<meta name="twitter:title" content="Default" />
<meta name="twitter:description" content="Default" />
</head><body><div id="root"></div><script src="/assets/app.js"></script></body></html>`;

describe("static SEO route HTML", () => {
  it("writes one route-specific description, canonical and crawlable H1", () => {
    const html = renderStaticSeoHtml(baseHtml, {
      path: "/blog/test-post",
      title: "Test & Learn | ViaSetu",
      description: "Compare <couriers> safely & quickly.",
      h1: "Test <Post>",
      type: "article",
    });

    assert.match(html, /<title>Test &amp; Learn \| ViaSetu<\/title>/);
    assert.match(html, /<meta name="description" content="Compare &lt;couriers&gt; safely &amp; quickly\." \/>/);
    assert.match(html, /<link rel="canonical" href="https:\/\/www\.viasetu\.com\/blog\/test-post" \/>/);
    assert.match(html, /<meta property="og:type" content="article" \/>/);
    assert.match(html, /<h1[^>]*>Test &lt;Post&gt;<\/h1>/);
    assert.equal((html.match(/<meta name="description"/g) || []).length, 1);
    assert.equal((html.match(/<h1/g) || []).length, 1);
    assert.match(html, /<script src="\/assets\/app\.js"><\/script>/);
  });

  it("rejects a base document without an empty React root", () => {
    assert.throws(() => renderStaticSeoHtml("<html><head><title>x</title></head><body></body></html>", {
      path: "/blog/test",
      title: "Test",
      description: "Description",
      h1: "Test",
    }), /missing an empty #root/);
  });

  it("keeps fixed SEO routes while dynamic CMS URLs fall back to the live React app", () => {
    const config = JSON.parse(readFileSync("vercel.json", "utf8")) as {
      rewrites: Array<{ source: string; destination: string }>;
    };
    const fallbackIndex = config.rewrites.findIndex((rewrite) => rewrite.destination === "/index.html");
    assert.ok(fallbackIndex > -1, "SPA fallback rewrite is missing");

    for (const [source, destination] of [
      ["/tracking", "/tracking/index.html"],
      ["/blog", "/blog/index.html"],
    ]) {
      const routeIndex = config.rewrites.findIndex((rewrite) => rewrite.source === source && rewrite.destination === destination);
      assert.ok(routeIndex > -1, `missing SEO rewrite for ${source}`);
      assert.ok(routeIndex < fallbackIndex, `${source} must be resolved before the SPA fallback`);
    }

    for (const source of ["/blog/:slug", "/p/:slug", "/courier/:slug"]) {
      const missingFileRewrite = config.rewrites.some((rewrite) =>
        rewrite.source === source && rewrite.destination === `${source}/index.html`,
      );
      assert.equal(missingFileRewrite, false, `${source} must not require a build-time HTML file`);
    }
  });

  it("routes Ahrefs crawlers to the dynamic CMS prerender fallback", () => {
    const config = JSON.parse(readFileSync("vercel.json", "utf8")) as {
      rewrites: Array<{
        source: string;
        destination: string;
        has?: Array<{ type: string; key: string; value: string }>;
      }>;
    };
    const crawlerRewrite = config.rewrites.find((rewrite) =>
      rewrite.source === "/blog/:slug"
      && rewrite.destination.includes("/cms-prerender"),
    );
    const userAgentRule = crawlerRewrite?.has?.find((rule) =>
      rule.type === "header" && rule.key === "user-agent",
    );

    assert.ok(userAgentRule, "crawler prerender user-agent rule is missing");
    const matcher = new RegExp(userAgentRule.value.replace(/^\(\?i\)/, ""), "i");
    assert.match("Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)", matcher);
    assert.match("Mozilla/5.0 (compatible; AhrefsSiteAudit/6.1; +http://ahrefs.com/robot/site-audit)", matcher);
  });
});
