# Instagram প্ল্যান: @sifat.ahmed_ কে ওয়েব ডিজাইনার প্রোফাইল বানানো

## ১. এখন অবস্থা কী (December 2026)

| বিষয় | এখন | সমস্যা |
|---|---|---|
| Posts / Followers / Following | 177 / 704 / 1,892 | Following followers-এর প্রায় ৩ গুণ, দেখতে "follow-for-follow" লাগে |
| Name | Sifat Ahmed | কোনো keyword নেই, "web designer" লিখে search করলে আসবে না |
| Bio | "I like understanding how the whole thing works. Mail- hello@sifat.email" | আপনি কী করেন, কার জন্য, কেন DM দেবে: কিছুই বলে না |
| Link | কোনো website link নেই (শুধু Threads) | Client কাজ দেখার জায়গা পায় না |
| Grid | B&W selfie, quote (বাংলা/হিন্দি/ইংরেজি) | ব্যক্তিগত, কাজের প্রমাণ নেই |
| Highlights | Work, 🖤, Childhood, Charlie, Family… | Personal; client-এর জন্য কিছু নেই |

`syncaura.app` হলো আপনার app-এর brand page। ওটা আলাদাই থাকুক, ওখানে ওয়েব ডিজাইন পোস্ট দেবেন না।

## ২. Profile setup (১ দিনের কাজ, সব Instagram app থেকে)

1. **Professional account চালু করুন:** Settings → Account type and tools → Switch to professional → **Creator**। Category দিন **Web Designer**। Insights, contact button আর category label পাবেন।
2. **Name field** (এটা search-এ ধরে): `Sifat Ahmed | Web Designer`
3. **Bio** (যেকোনো একটা):
   ```
   I design & build websites that win clients 💻
   Portfolio · Business · Landing pages
   10+ live demos ↓  DM "WEBSITE" to start
   ```
   ```
   Websites for creators & small businesses ⚡
   Fast · mobile-first · SEO-ready
   📩 DM "WEBSITE" | hello@sifat.email
   ```
4. **Link:** `https://hellosifat-dev.github.io/web-showcase/` (সব demo এক পেজে)। দ্বিতীয় link: email বা WhatsApp।
5. **Contact button:** Edit profile → Contact options → Email `hello@sifat.email`।
6. **Profile photo:** আপনার মুখ পরিষ্কার দেখা যায় এমন ছবি, সাধারণ background। B&W চলবে, কিন্তু মুখ আলোয় থাকা চাই।

## ৩. পুরনো content গোছানো (delete নয়, archive)

- Personal পোস্টগুলো **Archive** করুন (post → ⋯ → Archive)। এতে সব আপনার কাছে থাকে, পরে চাইলে ফেরত আনা যায়, শুধু অন্যরা দেখে না।
- একসাথে ১০০+ পোস্ট archive করবেন না। দিনে ২০–৩০টা করে করুন, যাতে Instagram action block না দেয়।
- Personal highlights (Childhood, Family, Charlie…) archive করুন, নতুন বানান:
  **Portfolio · Business · Process · Reviews · Services · About**
- **Following কমান:** ১,৮৯২ থেকে ধীরে ধীরে, দিনে ৫০–১০০ জন unfollow করে ~৫০০-এর নিচে আনুন।

## ৪. Grid ও brand look

- প্রতিটা cover একই style-এ: কালো background, marble statue ছবি, এক রঙের glow, Anton font-এ বড় title, নিচে handle। এই repo-র `tools/render.mjs` সেটাই বানায়।
- রঙ: প্রতি series-এর জন্য ১টা accent (Portfolio = amber, Business = violet)। সব মিলিয়ে ৩–৪টার বেশি রঙ নয়।
- **৩টা post pin করুন:** (১) "Hi, I'm Sifat: I build websites" intro, (২) Portfolio Websites Part 01, (৩) Business Websites Part 02।

## ৫. Content plan (সপ্তাহে)

| দিন | Format | Idea |
|---|---|---|
| শনি | Carousel | "5 ___ Websites" series (Restaurant, Clinic, Agency, SaaS, Personal brand…) |
| সোম | Reel (১০–১৫ সেকেন্ড) | একটা demo site scroll করার screen recording + trending audio + টেক্সট "Built this in 2 days" |
| বুধ | Carousel | Before → After redesign, বা "৫টা ভুল যেটা আপনার website-কে slow করে" |
| শুক্র | Reel | Process: Figma → code → live, বা client-এর ভাষ্য |
| প্রতিদিন | Story | কাজের ঝলক, poll ("কোন design ভালো? A/B"), DM-এর link |

- **Caption:** প্রথম লাইনে hook, তারপর numbered list আর live link, শেষে CTA (DM "WEBSITE")। Hashtag ৮–১২টা, niche-এর (#webdesign #portfoliowebsite …)।
- **Post-এর সময়:** বাংলাদেশি audience-এর জন্য রাত ৮–১০টা (BST)। বিদেশি client চাইলে সকাল ৯–১১টা BST (US-এর রাত, UK-এর ভোর) test করুন। Insights দেখে ঠিক করুন।
- **প্রথম ৩০ মিনিট:** প্রতিটা comment-এর reply দিন। এতে reach বাড়ে।
- **DM keyword:** কেউ "WEBSITE" লিখলে একটা ready reply রাখুন (Settings → Business tools → Saved replies): service list, দাম শুরু কত, portfolio link।

## ৬. ৩০ দিনের লক্ষ্য

- Profile পুরো set up, highlights তৈরি, ৩টা pin।
- ৮টা carousel + ৮টা reel।
- Following ৫০০-এর নিচে।
- Insights-এ দেখুন কোন পোস্টে **saves** আর **shares** বেশি, সেই niche বেশি বানান।

---
নতুন post বানাতে: `posts.config.json`-এ নতুন একটা post যোগ করুন (sites + coverImage), নতুন site `sites/<slug>/`-এ রাখুন, তারপর `npm run build`।
