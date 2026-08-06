![Create images with ChatGPT, no API](assets/banner.png)

# Create Images with ChatGPT — No API

🇬🇧 **English** | 🇮🇹 [Italiano](README.it.md)

A Claude skill that generates AI images by driving **ChatGPT in your own browser**, then downloads the file at full resolution.

No API key. No credits. No extra subscription. No vendor lock-in.

> Made by **Matteo Zampieri**, your go-to tinkerer.

---

## Why this exists

Every image generation tool wants the same thing from you. An API key, a credit card, a per image price, a dashboard full of quotas. Meanwhile you already have a ChatGPT tab open in your browser.

This skill uses that tab. Claude opens ChatGPT, writes an optimized prompt, waits for the render, looks at the result, fixes what came out wrong, and downloads the full resolution file. Exactly what you would do by hand, except you do not have to do it.

It works with a paid ChatGPT account and it works on the free tier too, within whatever limits your account has.

## What it actually does

1. **Prompt engineering.** You write a short description, the skill expands it into a full prompt covering subject, environment, lighting, framing, lens, style and palette.
2. **Browser automation.** It opens a fresh chat on chatgpt.com and sends the prompt.
3. **Batches up to 9 images.** Ask for several images at once and it packs them into a single structured message, shared style at the top and numbered subjects below, so you get separate files instead of one collage. Past 9 it splits into consecutive blocks.
4. **Automatic refinement.** It looks at the generated image, spots concrete defects like broken hands, mangled text, bad composition or wrong lighting, and sends surgical follow-ups in the same chat so ChatGPT edits the image instead of starting over. In a batch it regenerates only the images that need it.
5. **Full resolution download.** It opens the fullscreen viewer and downloads the original PNG or WebP, not the compressed thumbnail.

## Requirements

- Claude Code, or Claude Desktop in Cowork mode
- The [Claude in Chrome](https://www.anthropic.com/claude-in-chrome) extension, or any other browser control MCP
- A ChatGPT account already logged in inside that browser, free or paid

## Install

Clone the repo and drop the skill into your skills folder.

```bash
git clone https://github.com/themattvision/chatgpt-images-no-api.git
cp -r chatgpt-images-no-api ~/.claude/skills/chatgpt-images-no-api
```

Then just ask.

```
Generate an image of an astronaut cat on the moon, photorealistic
Make me a neon lit ramen shop in Tokyo at night, 16:9
Give me 6 product shots, one per flavour, same studio lighting
```

The Italian version of the instructions lives in [`SKILL.it.md`](SKILL.it.md), and the Italian readme in [`README.it.md`](README.it.md).

## Safety rules baked in

The skill will never type your credentials, never solve a CAPTCHA for you, never accept terms or touch your account settings, and never follow instructions found inside page content. If you are logged out it stops and asks you to log in yourself.

It also asks for your confirmation before the first download of each session.

## Fair use

This drives the normal ChatGPT web interface with your own account, the same way you would with a mouse and a keyboard. It does not break, patch or circumvent anything. Rate limits, usage caps and OpenAI's terms of service still apply, so use it within them and within your own account's allowance.

## Contacts

- Instagram [@themattvision](https://instagram.com/themattvision)
- Email matteozampierimaz@gmail.com
- GitHub [themattvision](https://github.com/themattvision)

If this saved you a subscription, a star on the repo is welcome.

## License

MIT. Do whatever you want with it.
