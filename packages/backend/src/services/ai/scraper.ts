/** Robust website scraper — extracts structure, content, branding, and contact info. */

export interface ScrapedSite {
  url: string;
  title: string;
  metaDescription: string;
  ogImage: string;
  headings: { level: string; text: string }[];
  paragraphs: string[];
  images: { src: string; alt: string }[];
  links: { text: string; href: string }[];
  colors: string[];
  navItems: { text: string; href: string }[];
  phones: string[];
  emails: string[];
  address: string;
  socialLinks: string[];
  footerText: string;
  buttonTexts: string[];
  listItems: string[];
}

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

const COMMON_HEADERS: Record<string, string> = {
  "User-Agent": BROWSER_UA,
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9",
};

export async function scrapeUrl(url: string): Promise<ScrapedSite> {
  // Step 1: Fetch with manual redirect handling + cookie jar
  let currentUrl = url;
  let cookies = "";
  let res: Response | undefined;

  for (let i = 0; i < 10; i++) {
    const headers: Record<string, string> = { ...COMMON_HEADERS };
    if (cookies) headers["Cookie"] = cookies;

    res = await fetch(currentUrl, {
      headers,
      redirect: "manual",
      signal: AbortSignal.timeout(20000),
    });

    // Accumulate cookies
    const setCookie = res.headers.getSetCookie?.() ?? [];
    for (const c of setCookie) {
      const kv = c.split(";")[0];
      cookies = cookies ? `${cookies}; ${kv}` : kv;
    }

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get("location");
      if (!location) break;
      currentUrl = new URL(location, currentUrl).href;
      continue;
    }
    break;
  }

  if (!res) throw new Error(`Failed to fetch ${url}: No response`);

  let html = await res.text();

  // Step 2: Solve WAF JS challenges (Sucuri/Cloudproxy)
  if (!res.ok || isSucuriChallenge(html)) {
    const solved = solveSucuriChallenge(html);
    if (solved) {
      cookies = cookies ? `${cookies}; ${solved}` : solved;
      const headers: Record<string, string> = {
        ...COMMON_HEADERS,
        Cookie: cookies,
      };
      const res2 = await fetch(currentUrl, {
        headers,
        redirect: "follow",
        signal: AbortSignal.timeout(20000),
      });
      if (res2.ok) {
        html = await res2.text();
        return parseHtml(res2.url || currentUrl, html);
      }
    }
    if (!res.ok) {
      throw new Error(
        `Website has bot protection that could not be bypassed (${res.status}). Try a different URL.`,
      );
    }
  }

  return parseHtml(currentUrl, html);
}

function isSucuriChallenge(html: string): boolean {
  return (
    html.includes("sucuri_cloudproxy_js") ||
    (html.includes("You are being redirected") && html.includes("S='"))
  );
}

function solveSucuriChallenge(html: string): string | null {
  try {
    const sMatch = html.match(/S\s*=\s*'([A-Za-z0-9+/=]+)'/);
    if (!sMatch) return null;
    const decoded = Buffer.from(sMatch[1], "base64").toString();
    const doc = { cookie: "" };
    const loc = { reload: () => {} };
    const fn = new Function(
      "document",
      "location",
      "String",
      decoded + "; return document.cookie;",
    );
    const cookie: string = fn(doc, loc, String);
    return cookie.split(";")[0];
  } catch {
    return null;
  }
}

// ─── HTML Parsing ───────────────────────────────────────────────────

function parseHtml(url: string, html: string): ScrapedSite {
  const raw = html;

  // Strip scripts and styles for content extraction
  const clean = html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");

  const title =
    extractFirst(clean, /<title[^>]*>([\s\S]*?)<\/title>/i) || "";

  const metaDescription =
    extractFirst(
      clean,
      /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*?)["']/i,
    ) ||
    extractFirst(
      clean,
      /<meta[^>]+content=["']([^"']*?)["'][^>]+name=["']description["']/i,
    ) ||
    "";

  const ogImage =
    extractFirst(
      raw,
      /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']*?)["']/i,
    ) ||
    extractFirst(
      raw,
      /<meta[^>]+content=["']([^"']*?)["'][^>]+property=["']og:image["']/i,
    ) ||
    "";

  // Headings
  const headings: ScrapedSite["headings"] = [];
  let m: RegExpExecArray | null;
  const headingRe = /<(h[1-6])[^>]*>([\s\S]*?)<\/\1>/gi;
  while ((m = headingRe.exec(clean)) !== null) {
    const text = stripTags(m[2]).trim();
    if (text) headings.push({ level: m[1], text: text.slice(0, 200) });
  }

  // Paragraphs
  const paragraphs: string[] = [];
  const pRe = /<p[^>]*>([\s\S]*?)<\/p>/gi;
  while ((m = pRe.exec(clean)) !== null) {
    const text = stripTags(m[1]).trim();
    if (text && text.length > 10) paragraphs.push(text.slice(0, 500));
  }

  // Images
  const images: ScrapedSite["images"] = [];
  const imgRe = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
  while ((m = imgRe.exec(clean)) !== null) {
    const alt = extractFirst(m[0], /alt=["']([^"']*?)["']/i) || "";
    const src = resolveUrl(url, m[1]);
    images.push({ src, alt });
  }

  // Links
  const links: ScrapedSite["links"] = [];
  const linkRe = /<a[^>]+href=["']([^"'#]*?)["'][^>]*>([\s\S]*?)<\/a>/gi;
  while ((m = linkRe.exec(clean)) !== null) {
    const text = stripTags(m[2]).trim();
    if (text && m[1]) links.push({ text: text.slice(0, 80), href: m[1] });
  }

  // Colors from inline styles AND stylesheets
  const colors = new Set<string>();
  const colorRe =
    /#(?:[0-9a-fA-F]{3,8})\b|rgba?\(\s*\d+[\s,]+\d+[\s,]+\d+[^)]*\)/g;
  while ((m = colorRe.exec(raw)) !== null) {
    colors.add(m[0]);
  }

  // Navigation items with href
  const navItems: ScrapedSite["navItems"] = [];
  const navBlock =
    extractFirst(clean, /<nav[^>]*>([\s\S]*?)<\/nav>/i) || "";
  if (navBlock) {
    const navLinkRe = /<a[^>]+href=["']([^"']*?)["'][^>]*>([\s\S]*?)<\/a>/gi;
    while ((m = navLinkRe.exec(navBlock)) !== null) {
      const text = stripTags(m[2]).trim();
      if (text) navItems.push({ text: text.slice(0, 50), href: m[1] });
    }
  }

  // Phone numbers from tel: links and text patterns
  const phones = new Set<string>();
  const telRe = /href=["']tel:([^"']+)["']/gi;
  while ((m = telRe.exec(clean)) !== null) phones.add(m[1].trim());
  const phoneTextRe =
    /(?:\+1[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/g;
  while ((m = phoneTextRe.exec(clean)) !== null) phones.add(m[0].trim());

  // Email addresses from mailto: and text patterns
  const emails = new Set<string>();
  const mailtoRe = /href=["']mailto:([^"'?]+)/gi;
  while ((m = mailtoRe.exec(clean)) !== null) emails.add(m[1].trim());
  const emailTextRe =
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const cleanText = stripTags(clean);
  while ((m = emailTextRe.exec(cleanText)) !== null) emails.add(m[0]);

  // Social media links
  const socialLinks = new Set<string>();
  const socialDomains = [
    "facebook.com",
    "twitter.com",
    "x.com",
    "instagram.com",
    "linkedin.com",
    "youtube.com",
    "tiktok.com",
    "pinterest.com",
    "github.com",
    "yelp.com",
  ];
  for (const link of links) {
    for (const domain of socialDomains) {
      if (link.href.includes(domain)) {
        socialLinks.add(resolveUrl(url, link.href));
        break;
      }
    }
  }

  // Address - look for common address patterns in structured data or footer
  let address = "";
  const addressJsonLd = extractFirst(
    raw,
    /"streetAddress"\s*:\s*"([^"]+)"/i,
  );
  if (addressJsonLd) {
    address = addressJsonLd;
    const city = extractFirst(raw, /"addressLocality"\s*:\s*"([^"]+)"/i);
    const state = extractFirst(raw, /"addressRegion"\s*:\s*"([^"]+)"/i);
    const zip = extractFirst(raw, /"postalCode"\s*:\s*"([^"]+)"/i);
    if (city) address += `, ${city}`;
    if (state) address += `, ${state}`;
    if (zip) address += ` ${zip}`;
  }

  // Footer text
  let footerText = "";
  const footerBlock =
    extractFirst(clean, /<footer[^>]*>([\s\S]*?)<\/footer>/i) || "";
  if (footerBlock) {
    footerText = stripTags(footerBlock).trim().slice(0, 500);
  }

  // Button texts (from <button> and <a> with button-like classes)
  const buttonTexts: string[] = [];
  const btnRe = /<button[^>]*>([\s\S]*?)<\/button>/gi;
  while ((m = btnRe.exec(clean)) !== null) {
    const text = stripTags(m[1]).trim();
    if (text && text.length > 1 && text.length < 50) buttonTexts.push(text);
  }
  // Also look for links with "btn" or "button" class
  const btnLinkRe =
    /<a[^>]+class=["'][^"']*\b(?:btn|button|cta)\b[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi;
  while ((m = btnLinkRe.exec(clean)) !== null) {
    const text = stripTags(m[1]).trim();
    if (text && text.length > 1 && text.length < 50) buttonTexts.push(text);
  }

  // List items (from <li> tags)
  const listItems: string[] = [];
  const liRe = /<li[^>]*>([\s\S]*?)<\/li>/gi;
  while ((m = liRe.exec(clean)) !== null) {
    const text = stripTags(m[1]).trim();
    if (text && text.length > 3 && text.length < 200) listItems.push(text);
  }

  return {
    url,
    title: stripTags(title).trim(),
    metaDescription: metaDescription.trim(),
    ogImage: ogImage ? resolveUrl(url, ogImage) : "",
    headings: headings.slice(0, 40),
    paragraphs: paragraphs.slice(0, 40),
    images: images.slice(0, 20),
    links: links.slice(0, 40),
    colors: [...colors].slice(0, 25),
    navItems: navItems.slice(0, 20),
    phones: [...phones].slice(0, 5),
    emails: [...emails].slice(0, 5),
    address,
    socialLinks: [...socialLinks].slice(0, 10),
    footerText,
    buttonTexts: [...new Set(buttonTexts)].slice(0, 15),
    listItems: listItems.slice(0, 30),
  };
}

function stripTags(html: string): string {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ");
}

function extractFirst(html: string, re: RegExp): string | null {
  const m = re.exec(html);
  return m ? m[1] : null;
}

function resolveUrl(base: string, relative: string): string {
  try {
    return new URL(relative, base).href;
  } catch {
    return relative;
  }
}
