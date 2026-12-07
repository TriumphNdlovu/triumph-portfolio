# Triumph Ndlovu's Portfolio

My personal portfolio, built as a desktop that works like a Mac. Explore my projects, skills, resume and blog the way you'd explore a real computer.

## Features

- **Mac-style desktop:** boot screen, lock screen, menu bar with working menus, a Dock with magnification, Launchpad, desktop icons with rubber-band selection, and right-click menus.
- **iPhone version on phones:** an iOS 27–style Liquid Glass home screen with widgets, a swipe-up lock screen, Control Center, notification banners and full-screen apps. The browser back button closes the open app.
- **Desktop widgets:** Now, Clock (Triumph's local time), Latest Post and a live GitHub contributions graph. Like macOS Sonoma, they turn monochrome while an app is in front. Toggle them in System Settings → Desktop & Dock.
- **Quick résumé access:** a Résumé menu in the menu bar, download links on the lock screen, and a résumé notification on the phone lock screen.
- **Real windows:** drag, resize from any edge, zoom, minimise into the Dock, and focus/stacking.
- **Spotlight (⌘K / Ctrl K):** search apps, projects, skills, blog posts and actions, with a preview pane and a built-in calculator.
- **Control Center and Notification Center:** dark mode, Focus, Night Shift, brightness, volume and wallpaper, plus clock, calendar, GitHub and project widgets.
- **System Settings:** light, dark or auto appearance, nine accent colours, dynamic wallpapers, and Dock and display options (saved in localStorage).
- **Apps:**
  - About Me
  - Projects (Finder-style, with filters, tags, list view and Quick Look)
  - Skills
  - Resume (document view plus PDF)
  - Blog (browser-style Markdown reader)
  - Contact (Mail-style form)
  - Terminal (zsh-style, with `help`, `ls`, `cd`, `cat`, `open`, `neofetch` and more)
  - Welcome notes
  - Whack-a-Frog
  - Trash
- **Deep links:** `/?open=projects`, `/?open=resume`, `/?open=contact`… skip the lock screen and open an app straight away.

Design tokens such as colours, the type scale and control sizes follow Apple's macOS Human Interface Guidelines. The wallpapers are original SVG artwork. SF Pro is used on Apple devices, and Inter is the fallback elsewhere.

## Tech stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS with CSS-variable design tokens
- **Content:** Markdown blog posts in `src/posts` (parsed with gray-matter and marked)
- **Email:** Nodemailer via `/api/sendMail`

## Project structure

```
src/
  app/            Next.js layout, page, global styles and API routes
  os/
    data.ts       all portfolio content (profile, projects, experience, skills…)
    appMeta.ts    app registry (names, window sizes, Dock order)
    store.tsx     window manager, settings, notifications
    system/       menu bar, Dock, windows, Spotlight, panels, lock/boot screens
    apps/         one file per app
    phone/        the iOS version shown on phones
    ui.tsx        shared macOS-style controls
  posts/          blog posts (Markdown)
public/wallpapers original dynamic wallpapers (light + dark)
```

To update content, edit `src/os/data.ts` (the `NOW` block feeds the Now widget, `RESUME_PDF` the download buttons). To add a blog post, drop a Markdown file with `title`, `date`, `author` and `description` front matter into `src/posts`.

## Run locally

```bash
git clone https://github.com/TriumphNdlovu/triumph-portfolio.git
cd triumph-portfolio
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The contact form needs `EMAIL_USER` and `EMAIL_PASS` (a Gmail app password) in `.env.local`.

## Deployment

Optimised for deployment on Vercel.

## Contact

For website enquiries or collaboration, email me at [realtriumphndlovu@gmail.com](mailto:realtriumphndlovu@gmail.com).
