---
layout: post
lang: en-US
locale: en_US
ref: gif-in-slides-powerpoint
title: "How to Put a GIF in Google Slides or PowerPoint (and Why It Won't Play)"
date: 2026-12-02 20:40:00 +0900
category: "Guide"
tags: [GoogleSlides, PowerPoint, GIFInSlides, AnimatedGIF, Presentation]
excerpt: "Where to insert an animated GIF in Google Slides and PowerPoint, the cases where it won't play (PowerPoint for the web, still GIFs, Windows animation settings), and what size a slide GIF should be."
description: "Insert an animated GIF in Google Slides (upload, by URL, GIFs and stickers search) and PowerPoint (Windows, Mac, web), why a GIF won't play (PowerPoint for the web can't play GIFs), and how to make a slide-sized GIF from a video."
permalink: /en/blog/gif-in-google-slides-powerpoint/
---

A short GIF can explain a step on a slide faster than a paragraph: a click, a gesture, a before-and-after. Inserting one is the same as inserting a picture in both Google Slides and PowerPoint. The trouble starts when it doesn't move during the presentation. Here's where to insert it in each app, the cases where it won't play, and how to make a GIF that fits a slide, based on Google's and Microsoft's help pages as of December 2026.

## Google Slides

Go to **Insert > Image** and choose where the GIF comes from:

| Option | What Google's help page says |
|---|---|
| Upload from computer | "Insert an image saved on your device." |
| Drive & Photos | "Use an image from your Google Drive or Photos library." |
| By URL | "Insert a link to your image or insert a .gif." |
| Stock & web | "Insert stock images, GIF files, stickers, and Google images." |

Slides also has a built-in GIF search: **Insert > Image > GIFs and stickers**. A panel opens on the right; type a keyword, and the results show GIFs by default (you can switch to Stickers).

Once it's on the slide, the GIF plays by itself. Google's help page talks about playback only for **videos** ("Google Slides now automatically plays videos like other animation or slide transitions"). I couldn't find any setting for how a GIF loops or when it starts, so make the GIF behave the way you want before you insert it.

For a long clip, or one with sound, use **Insert > Video** instead. Google lists three sources: "Search YouTube," "By URL," and "Google Drive."

## PowerPoint

Microsoft has an article just for this, and the steps differ by platform.

**Windows:** "In the Insert tab of the ribbon, click Pictures." Choose the GIF in the dialog and click **Insert**. To see it play, go to **Slide Show > From Current Slide**.

**Mac:** "On Home tab of the ribbon, under Insert, click Picture > Picture from File." To see it play, choose **Slide Show > Play from Current Slide**.

**PowerPoint for the web:** You can insert a GIF the same way as any picture, but Microsoft is direct about it: "PowerPoint for the web can't play animated GIFs." If you'll present from a browser, the GIF will sit still. Present from the desktop app instead, or use a video.

On Windows, you can also search for GIFs with **Insert Online Pictures** (or **Insert Clip Art**, depending on your version). Microsoft suggests searching for "animated gif."

## When the GIF won't play

Go through these in order:

1. **Are you in PowerPoint for the web?** It can't play animated GIFs. Open the file in the desktop app.
2. **Is the GIF actually animated?** Microsoft's article points out that "a .gif file can be either a still image or an animated image." Open the file in a browser. If it doesn't move there, it's a still picture with a .gif extension.
3. **Are Windows animations turned off?** Microsoft says that turning off Windows animations turns off animations in Office apps, and Outlook, for example, stops playing GIFs when Windows animations are off. If GIFs don't move in desktop PowerPoint either, check **Settings > Accessibility > Visual effects > Animation effects** on Windows 11, or **Show animations in Windows** on Windows 10.
4. **Did it play once and stop?** A GIF stores its own repeat count. If it was saved to play once, it stops on the last frame. GIFs made on this site are saved to loop forever, so they keep playing while the slide is up.

I couldn't find a built-in way to pause a GIF or change its loop count in PowerPoint. If you need play and pause buttons, insert the clip as a video instead.

## GIF or video on a slide?

| | GIF | Video |
|---|---|---|
| Starts | On its own, as soon as the slide shows | Depends on playback settings |
| Sound | None | Yes |
| Play/pause | No | Yes |
| Good for | Short loops: a click, a gesture, a result | Anything long, or with sound |

My rule of thumb: if it's under about 5 seconds and makes sense on mute, a GIF works better. It just loops while you talk, and you never have to click Play. If it's longer, needs sound, or needs to stop at a certain point, use a video. [GIF or video?](/en/blog/gif-vs-video/) has more on choosing.

## Making a slide-sized GIF from a video

A slide is usually 16:9, but a GIF rarely needs to fill it. On a projector or a shared screen, a GIF in the corner of a slide looks fine at 400–540 pixels wide, and even a full-width one rarely needs more than 720–900.

Size matters too, since every GIF is stored inside the presentation file. From the same 4.5-second clip I made in [How to reduce GIF file size](/en/blog/reduce-gif-size/), at 10 frames per second and quality 100:

| Width | File size (4.5s) |
|---|---|
| 900px | 13.98MB |
| 720px | 9.12MB |
| 540px | 5.20MB |
| 400px | 2.96MB |

A handful of 900-pixel GIFs adds up fast, so I use 540 unless the GIF really fills the slide. Here's how:

1. Add your video to the [converter](/en/). It runs in your browser, so nothing is uploaded.
2. The default **Balanced** level (540px, 10 frames per second) suits most slides. For a full-slide GIF, move the slider toward High-spec.
3. Keep it short: **2–5 seconds**. Cut anything extra with [Trim GIF](/en/gif-trim/).
4. Insert it with **Insert > Image > Upload from computer** in Slides, or **Insert > Pictures** in PowerPoint.

## Summary

- **Google Slides:** Insert > Image (Upload, Drive & Photos, By URL, Stock & web), or **GIFs and stickers** to search
- **PowerPoint:** Insert > Pictures on Windows, Insert > Picture > Picture from File on Mac
- **PowerPoint for the web can't play GIFs**; present from the desktop app
- Not moving? Check that the GIF is animated, that Windows animations are on, and that it's set to loop
- For slides, **540px and 2–5 seconds** is plenty; use a video for anything longer or with sound
