---
layout: post
lang: en-US
locale: en_US
ref: notion-gif
title: "How to Add a GIF to Notion: the 5MB Free Plan Limit, Covers, and Gallery Cards"
date: 2026-12-23 09:20:00 +0900
category: "Guide"
tags: [Notion, NotionGIF, NotionCover, GIFSizeLimit, AnimatedGIF]
excerpt: "How to add a GIF to a Notion page, cover, or gallery card, what the Free plan's 5MB per-file limit means for GIFs, and what to check when a GIF won't upload, won't play, or looks blurry."
description: "Add a GIF to Notion: Free plan files must be under 5MB, paid plans allow 5GB. Page body, cover, gallery card preview, and GIPHY embeds, plus a measured example of fitting a 5.28MB GIF under 5MB."
image: /assets/img/notion-gif-5mb-seconds.png
permalink: /en/blog/notion-gif/
---

With GIFs in Notion, people usually get stuck in one of two ways: on the Free plan the GIF won't upload, or a GIF cover looks stretched and blurry. Here's where GIFs can go and what the limits are, based on Notion's help center and pricing page as of December 23, 2026, plus a GIF just over 5MB that I shrank to fit.

## Notion GIF size limits: 5MB on Free, 5GB on paid plans

From Notion's [pricing page](https://www.notion.com/pricing) and [images, files and media help](https://www.notion.com/help/images-files-and-media):

| Plan | Per file | Total storage |
|---|---|---|
| Free | 5MB | 512MB |
| Plus | 5GB | 256GB + 5GB per added member |
| Business | 5GB | 512GB + 10GB per added member |
| Enterprise | 5GB | Custom |

The help page says, "If you're on the Free Plan, all files you upload must be under 5MB," so covers and database Files & media uploads count too. The Free plan's 512MB is shared by the whole workspace ([file storage help](https://www.notion.com/help/file-storage-limits-in-notion)): about a hundred near-5MB GIFs would fill it.

## Three ways to add a GIF to a Notion page

GIF is on Notion's list of supported image types, so there's nothing to convert.

1. **Upload:** Drag the GIF onto the page, or type `/image` and upload it. The 5MB limit applies.
2. **Embed by link:** The image block can also "embed an image from elsewhere using its URL." It loads from the original address, so if the GIF is deleted there, it disappears from your page.
3. **GIPHY:** Type `/embed` and paste a GIPHY link. Notion's [embed help](https://www.notion.com/help/embed-and-connect-other-apps) lists GIPHY among commonly embedded apps.

Stretching a GIF beyond its own width makes it blurrier.

## Using a GIF as a Notion cover

Hover over the top of the page, click **Add cover**, then **Change cover**, and use **Upload** or **Link** ([Notion help](https://www.notion.com/help/customize-and-style-your-content)). Notion's help doesn't mention GIF covers, but [simple.ink's guide](https://www.simple.ink/guides/how-to-add-notion-covers) says an animated cover works exactly like a normal image.

The catch is size. Notion recommends "images at least 1,500 pixels wide" for covers, since the cover stretches across the page. On the Free plan, a wide GIF can't run long: even 900 pixels takes over 3MB per second (table below), and size grows with pixel count.

So on the Free plan, I'd make cover GIFs:

- A short loop of 1–2 seconds
- Of a scene where most of the frame stays still
- With the important part in the middle, since cover width (and so the crop) changes with the device and window ([Thomas Frank's guide](https://thomasjfrank.com/learn-notion/icons-and-cover-images/))

## Showing a GIF on gallery cards

In a gallery view, the card picture is set under **Layout > Card preview** ([gallery help](https://www.notion.com/help/galleries)):

| Card preview | What the card shows |
|---|---|
| Page cover | The page's cover |
| Page content | The page's first block (an image, if it is one) |
| A Files & media property | Images uploaded to that property |

**Fit image** on shows the whole image; off crops it to fill the card. Notion's help doesn't say whether GIFs animate on cards, so I won't claim either way.

[Matthias Frank](https://matthiasfrank.de/en/notion-updates/video-previews-for-gallery-views/) reports that cards have previewed video since February 2026 (I couldn't find Notion's own note). An MP4 is far smaller than the same GIF ([GIF or video?](/en/blog/gif-vs-video/)), so longer clips may work better as video.

## When a Notion GIF won't upload, play, or look sharp

From Notion's [can't upload or view a file](https://www.notion.com/help/cant-upload-or-view-a-file) page, plus problems in the GIF itself:

- **Won't upload:** On Free, it's over 5MB or the 512MB is full. Shrink it (example below).
- **"Too large to be displayed":** Notion suggests uploading it as a file, but then it's an attachment, not a moving picture. Shrinking is the better fix.
- **"This image couldn't be loaded":** Can happen with lots of images on one page; try putting them in toggles. If it works in an incognito window, clear your browser cache.
- **A linked GIF vanished:** It was removed from the original site. Also, "secure URLs to file uploads in Notion expire after 24 hours," so a copied Notion file URL used as a link can break the next day.
- **Plays once and stops:** The GIF was saved to play once. GIFs from this site loop forever.
- **Blurry:** Hover and click **Original** to open it full size. Sharp there means Notion is stretching it, so make it wider. Blurry there means the GIF itself; GIF frames are limited to 256 colors, which can band smooth gradients ([more on that](/en/blog/gifski-256-colors/)).

## How many seconds fit in 5MB?

For [How to reduce GIF file size](/en/blog/reduce-gif-size/), I made the same 4.5-second clip at different widths (10 fps, quality 100). Dividing 5MB by the size per second:

| Width | Size at 4.5s | Fits in 5MB |
|---|---|---|
| 900px | 13.98MB | about 1.6s |
| 720px | 9.12MB | about 2.5s |
| 540px | 5.20MB | about 4.3s |
| 400px | 2.96MB | about 7.6s |
| 320px | 1.95MB | about 11.5s |

<div class="gif-compare">
  <figure>
    <img src="/assets/img/notion-gif-5mb-seconds.png" alt="Horizontal bar chart of how many seconds of GIF fit in 5MB at each width: 900px 1.6s, 720px 2.5s, 540px 4.3s, 400px 7.6s, 320px 11.5s" width="1200" height="558" loading="lazy">
    <figcaption>The table above, drawn with Pillow. Going from 900px to 540px fits 2.7 times as many seconds</figcaption>
  </figure>
</div>

That's a typical camera clip; a screen recording fits much longer. For the page body, 540 pixels and about 4 seconds is a safe target.

## Example: fitting a 5.28MB GIF under Notion's 5MB

The matcha ice cream GIF on this site's [home page](/en/) was made at converter level 3 (540px, 10 fps, quality 90): 43 frames, 4.3 seconds, 5,275,038 bytes. That's over 5MB whether a megabyte is 1,000,000 or 1,048,576 bytes.

I re-encoded its frames with gifski (the same WebAssembly encoder the converter uses), changing one setting at a time:

| Change | Size | Free plan 5MB |
|---|---|---|
| Original (540px · quality 90 · 4.3s) | 5.28MB | Over |
| Re-saved, same settings | 4.87MB | Barely fits |
| Quality 80 | 4.54MB | Fits |
| 480px wide | 4.16MB | Fits |
| First 3.5s only (35 frames) | 3.95MB | Fits |
| 400px wide | 2.95MB | Fits |

Re-saving alone cut 8%, but that doesn't always happen, and 4.87MB leaves under 3% of headroom. I'd pick **quality 80 (4.54MB)**, which keeps the 540-pixel width.

<div class="gif-compare">
  <figure>
    <img src="/assets/img/notion-gif-zoom-original.jpg" alt="The ice cream cone from the original matcha GIF, cropped and enlarged 2x. A green matcha soft-serve in a cone held in a hand" width="360" height="360" loading="lazy">
    <figcaption>Original (level 3 · quality 90 · 5.28MB)</figcaption>
  </figure>
  <figure>
    <img src="/assets/img/notion-gif-zoom-q80.jpg" alt="The same area from the matcha GIF re-made at quality 80, cropped and enlarged 2x. It looks almost identical to the original" width="360" height="360" loading="lazy">
    <figcaption>Re-made at quality 80 with gifski (4.54MB)</figcaption>
  </figure>
</div>

Both are frame 21, cropped and enlarged 2x with Pillow. The difference is hard to spot.

[Compress GIF](/en/gif-compress/) does this for you: choose **Custom** and enter 5MB. It counts 1MB as 1,000,000 bytes with a 2% margin. It doesn't shorten clips, so use [Trim GIF](/en/gif-trim/) first.

## FAQ

### What's the GIF size limit on Notion's Free plan?

Under 5MB per file, with 512MB of storage per workspace. Paid plans allow 5GB per file.

### Does embedding by link get around 5MB?

The 5MB rule is about uploads, and Notion's help doesn't address linked images. A linked GIF only shows while the original stays online, so for pages you'll keep, shrink and upload it.

## Summary

- Notion Free: **under 5MB** per file; paid plans: **5GB**
- Page body: `/image` to upload or link; `/embed` for GIPHY
- Covers: 1,500px+ recommended, so on Free use a **short loop with little motion**
- In 5MB: **about 4.3s** at 540px, **about 7.6s** at 400px (10 fps)
- Just over 5MB? Re-make it at **quality 80** or 480px

For limits elsewhere, see [How long can a GIF be?](/en/blog/how-long-can-a-gif-be/)
