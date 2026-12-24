# JSecurity Ltd

**Your Safety. Our Mission.**

The website of JSecurity Ltd, a security company in Nairobi, Kenya: services, a blog, a contact section and an optional admin area. It is built with React 18, TypeScript, Vite 5, Tailwind CSS, shadcn/ui and anime.js.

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
2. **Your own server**, when `VITE_API_URL` is set, see "Admin area".
3. **WhatsApp**, when a WhatsApp number is set. WhatsApp opens with the finished message, and the visitor presses send there.
4. **Email**, when an email address is set. The visitor's email app opens with the finished message.

With none of them there is no form. If there is a phone number, it is shown. Otherwise the section says that contact details will follow.

For your own computer, copy `.env.example` to `.env.local`. Online, set the variables at your host and deploy again. The values become part of the public website, so never put a secret there.

## Put it online

Build command `npm run build`, folder `dist`. Settings for Vercel (`vercel.json`) and Netlify (`netlify.toml`) are included, so that every page address also works when it is opened directly.

## Admin area

The admin area is optional. It needs a server that is not part of this repository. Without one the website works on its own, and `/login` and `/admin` do not exist.

To switch it on, set `VITE_API_URL` to the full address of the server, for example `https://admin.example.com/api/v1`, and deploy again. The server has to allow the address of this website. Then:

- People sign in at `/login`. Three quick clicks on the logo lead there too. Accounts are made on the server and in the admin area, never in this repository.
- Published posts appear above the articles that are built in.
- Reviews appear once an admin has verified them.
- Team members appear on the home page when "Show on the website" is on.
- As soon as one service is active, the active ones replace the nine that are built in.
- The contact form stores messages on the server, and admins read them under Messages. A form service in `VITE_FORM_ENDPOINT` still comes first.

| Role | What it can do |
|------|----------------|
| Editor | Write posts and reviews, and change the own ones until they are on the website |
| Admin | All content, publishing, messages and the audit log |
| Super Admin | Everything, also the accounts |

The choices for categories, jobs and departments are in `src/content/categories.ts`.

To look at the screens without a server, start the website with sample data. This works only on your own computer, and a reload brings the samples back:

```sh
VITE_USE_MOCK=true npm run dev    # then open http://localhost:8080/login
```
