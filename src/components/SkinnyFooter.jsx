const socials = [
  {
    name: 'Spotify',
    href: 'https://open.spotify.com/show/2gMSpNkgeKlE2Nyu8Ru4gw',
    icon: (
      <>
        <circle cx="12" cy="12" r="9.25" />
        <path d="M7.8 9.6c2.9-.8 6.2-.5 8.8 1" />
        <path d="M8.5 12.7c2.4-.6 5-.4 7.1.8" />
        <path d="M9.3 15.6c1.9-.4 3.9-.2 5.5.6" />
      </>
    ),
  },
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/in/chihpao-chang-1745a423a/',
    icon: (
      <>
        <rect x="3.25" y="3.25" width="17.5" height="17.5" rx="3.2" />
        <path d="M8 10.5v5.5" />
        <circle cx="8" cy="7.75" r="0.6" fill="currentColor" stroke="none" />
        <path d="M11.5 16v-5.5m0 2c.4-1.2 1.4-2 2.6-2 1.5 0 2.4 1 2.4 2.7V16" />
      </>
    ),
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/chihpaoo/',
    icon: (
      <>
        <rect x="3.25" y="3.25" width="17.5" height="17.5" rx="4.5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17" cy="7" r="0.8" fill="currentColor" stroke="none" />
      </>
    ),
  },
];

export default function SkinnyFooter() {
  return (
    <footer className="cat-footer">
      <p>© {new Date().getFullYear()} 小保 · <span translate="no">Stupid Cat</span></p>
      <nav aria-label="社群連結">
        {socials.map(({ name, href, icon }) => (
          <a key={name} href={href} aria-label={name} title={name}>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {icon}
            </svg>
          </a>
        ))}
      </nav>
    </footer>
  );
}
