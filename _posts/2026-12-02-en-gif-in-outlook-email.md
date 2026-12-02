---
layout: post
lang: en-US
locale: en_US
ref: gif-in-outlook-email
title: "How to Put a GIF in an Outlook Email (and Fix a GIF That Won't Play)"
date: 2026-12-02 20:30:00 +0900
category: "Guide"
tags: [Outlook, OutlookGIF, EmailGIF, AnimatedGIF, GIFNotWorking]
excerpt: "How to insert an animated GIF in classic Outlook, new Outlook, Outlook on the web, and Outlook for Mac, why a GIF sometimes shows only its first frame, and how big a GIF should be for email."
description: "Insert an animated GIF into an Outlook email (classic, new Outlook, web, Mac), fix GIFs that only show the first frame (Play animated GIFs / Windows animation settings), and keep email GIFs small, with measured sizes."
permalink: /en/blog/gif-in-outlook-email/
---

Putting a GIF in an Outlook email is easy. Getting it to move on the other end is where people get stuck: the GIF arrives as a still picture, or it plays for you but not for your coworker. Here's how to insert one in each version of Outlook, what to check when it doesn't animate, and how small an email GIF should be, based on Microsoft's help pages as of December 2026.

## Insert the GIF into the message body

Insert the GIF as a **picture**, not as an attachment. An attached GIF arrives as a file the recipient has to open; an inserted one sits in the body of the email and plays there.

| Outlook | How to insert |
|---|---|
| Classic Outlook for Windows | Click in the message body, then **Insert > Pictures** (Illustrations group) |
| New Outlook for Windows, Outlook on the web | **Insert > Pictures**, choose the file, then **Open** |
| Outlook for Mac | Insert a picture into the message; the message must be in **HTML** format |

In classic Outlook, if the draft opened in the Reading Pane, Microsoft says to click **Pop Out** first so you get the full Insert menu.

### Searching for GIFs inside Outlook

Classic Outlook has one more option. Microsoft's help page says Microsoft 365 subscribers "can now insert Animated GIFs into your email messages using the Online Pictures option," which searches Bing Images. The same page mentions add-ins from GIF providers such as GIPHY. If you use images from a search, you're responsible for checking you're allowed to use them.

Outlook for Mac doesn't have this. Microsoft says, "Searching for and inserting online pictures directly from Outlook for Mac isn't currently supported." I couldn't find an official page that says new Outlook or Outlook on the web has a built-in GIF search either, so on those, insert a GIF file you made or saved.

## Why the GIF only shows its first frame

This is the most common complaint, and Microsoft has a help page for it. When an animated GIF arrives, "only a static image appears." The page explains: "By default, Outlook plays animated graphics in the body of email messages. If only the first frame of the animation appears, you have animations, or animated GIFs, disabled."

Where that switch lives depends on your version of classic Outlook:

- **Outlook for Microsoft 365, before version 2008:** File > Options > Advanced, then in the Display section, check **Play animated GIFs**.
- **Version 2008 or later:** Outlook follows the Windows setting.
  - Windows 10: Start, type **Show animations**, and turn on **Show animations in Windows**.
  - Windows 11: Settings (Windows + I) > **Accessibility** > **Visual effects**, and turn on **Animation effects**.

If you'd rather not change system settings, you can open that one message in a browser: on the **Message** tab, in the **Move** group, click **Actions > View in Browser**.

Turning off animations in Windows is a common accessibility and performance tweak, so a lot of people have it off without remembering. If your GIF plays on your phone but not in Outlook on your PC, check this first.

### Some recipients will only ever see the first frame

That setting is on the recipient's computer, not yours. You can't turn it on for them. Email-testing companies also report that older desktop versions of Outlook (2007 and later, before the Microsoft 365 builds) show only the first frame. Email on Acid says, "the desktop versions of Outlook 2007+ only display the first frame of a GIF." Microsoft's own page lists Outlook 2016 through 2024 as able to play GIFs when animations are on, so the reports don't fully agree. Either way, some people will see a still image.

So **make the first frame count.** If the GIF starts on a blank wall or a half-closed eye, that's all some readers get. Start the clip on the moment that explains itself: the finished screen, the product in view, the face mid-smile. With [Trim GIF](/en/gif-trim/), you can cut off the start so the GIF opens on a better frame.

## How big should an email GIF be?

Microsoft's pages put the total size of an Outlook.com email at 20–25MB, and that includes inserted pictures, not just attachments. Work accounts can have their own limits set by an admin. Gmail is 25MB for personal accounts. But hitting the limit isn't the real problem. A big GIF makes the email slow to open, especially on a phone, and the recipient downloads it every time.

I aim for **under 1MB** for email. Most email layouts are only around 600 pixels wide, so a large GIF doesn't look any better. Here's what the same 4.5-second clip came to in [How to reduce GIF file size](/en/blog/reduce-gif-size/):

| Settings (4.5s clip) | File size |
|---|---|
| 900px · 10 fps · quality 100 | 13.98MB |
| 540px · 10 fps · quality 90 | 4.58MB |
| 400px · 10 fps · quality 80 | 2.23MB |
| 320px · 5 fps · quality 70 | 0.77MB |

Only the last one is email-sized. For email, a short clip at a smaller width does more than a long, sharp one. Two or three seconds at 320–400 pixels is usually enough to show a product, a reaction, or a quick how-to step.

## Making an email GIF from a video

1. Add your video to the [converter](/en/). Nothing is uploaded; it runs in your browser.
2. Open **Custom settings** and set the size to **320–400**, frames per second to **5–10**, and quality to **70–80**.
3. Check the file size shown under the result. If it's over about 1MB, shorten the clip first, then lower frames per second.
4. If the first frame isn't a good still picture, trim the start with [Trim GIF](/en/gif-trim/).
5. In Outlook, **Insert > Pictures** and choose the GIF.

GIFs made on this site are saved to loop forever, so they keep playing as long as the email is open (for recipients whose Outlook plays GIFs).

## Summary

- Insert the GIF with **Insert > Pictures**, not as an attachment
- Classic Outlook (Microsoft 365) can search GIFs with **Online Pictures**; Outlook for Mac can't
- First frame only? Turn on **Play animated GIFs** (before version 2008) or **Windows animations** (version 2008 and later)
- Some recipients will only see the first frame, so **start the GIF on a good frame**
- Keep email GIFs **under about 1MB**: 320–400px, 5–10 fps, 2–3 seconds

For GIF size limits elsewhere, see [How long can a GIF be?](/en/blog/how-long-can-a-gif-be/)
