<div align="center">

# saladi.dev

**Something's cooking.** The personal site of Akash Saladi — coming soon.

[**saladi.dev**](https://saladi.dev) · [GitHub](https://github.com/akashsaladi) · [LinkedIn](https://www.linkedin.com/in/akashsaladi) · [X](https://x.com/akash_saladi) · [Instagram](https://www.instagram.com/akashsaladi)

</div>

## What it is

A single page that introduces me one card at a time — *I am → ఆ → Akash → Saladi → .dev → what I build → something's cooking* — in an endless column of capsule cards. Cards stay sharp in the middle of the screen and stretch, blur and split into colour as they drift away, like looking through glass.

- **Glass lens** — a WebGL fragment shader warps, blurs and chromatically splits the card strip; no libraries.
- **Two themes** — dark (mono + electric lime) by default, light (paper, signal orange, cobalt) via a glass-orb toggle with a circular reveal.
- **Cards drawn in code** — every card is painted on a 2D canvas, with a kolam (muggulu) dot motif and the Telugu letter ఆ.
- **Visitor counter** — the last card shows how many people have "tasted this dish", counted once per browser.
- **Glass bubble links** — every link pops a bubble and opens in a new tab.
- Scroll, drag, swipe or use the arrow keys. Add `?card=3` to the URL to start on a card.

## Stack

Plain HTML, CSS and JavaScript in one file — no build step. Hosted on Vercel; every push to `main` deploys.

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

Type: Bricolage Grotesque, Instrument Serif, Geist, Geist Mono and Noto Sans Telugu.
