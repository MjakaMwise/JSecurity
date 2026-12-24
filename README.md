# JSecurity Ltd

**Your Safety. Our Mission.**

The website of JSecurity Ltd, a security company in Nairobi, Kenya: services, a blog and a contact section. It is built with React 18, TypeScript, Vite 5, Tailwind CSS, shadcn/ui and anime.js.

## Start it on your computer

You need Node.js 20 or newer.

```sh
npm ci
npm run dev      # opens on http://localhost:8080
```

Other commands:

```sh
npm test         # all tests, also checks the settings below
npm run lint     # code style
npm run build    # finished website in dist/
npm run preview  # shows the finished website
```

## What to fill in

Everything the company has to decide is in three files. Anything left empty or unconfirmed is hidden from visitors. Run `npm test` after a change: it tells you when a value cannot work.

| File | What is in it |
|------|---------------|
| `src/content/site.ts` | Phone, WhatsApp, email, main address of the website, newsletter link, review links |
| `src/content/claims.ts` | Numbers, licences and promises. Set `confirmed: true` only for what the company can prove |
| `src/content/reviews.ts` | Client reviews and ratings. Set `confirmed: true` only with the client's consent |

`url` in `site.ts` is the one main address. Search engines and the preview picture of shared links use it. Change it when the website moves to its own domain.

The articles are in `src/lib/blogData.ts`, each with its sources. The privacy policy and the terms are in `src/pages/Privacy.tsx` and `src/pages/Terms.tsx`.

## Contact form

The form uses the first of these that is filled in:

1. **A form service**, when `VITE_FORM_ENDPOINT` is set. Any service that takes a JSON POST works, for example Formspree (`https://formspree.io/f/<form id>`) or Web3Forms (`https://api.web3forms.com/submit?access_key=<access key>`). The visitor sees "sent" only after the service has accepted the message.
2. **WhatsApp**, when a WhatsApp number is set. WhatsApp opens with the finished message, and the visitor presses send there.
3. **Email**, when an email address is set. The visitor's email app opens with the finished message.

With none of them there is no form. If there is a phone number, it is shown. Otherwise the section says that contact details will follow.

For your own computer, copy `.env.example` to `.env.local`. Online, set the variable at your host and deploy again. The value becomes part of the public website, so never put a secret there.

## Put it online

Build command `npm run build`, folder `dist`. Settings for Vercel (`vercel.json`) and Netlify (`netlify.toml`) are included, so that every page address also works when it is opened directly.

## Admin area

The screens under `/login` and `/admin` need a server that is not part of this repository. The website works without it, and changes made there do not appear on the website. To look at the screens with sample data that is gone after a reload, start with:

```sh
VITE_USE_MOCK=true npm run dev
```
