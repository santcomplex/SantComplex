'use client';

import type { AnchorHTMLAttributes, MouseEvent } from 'react';

type ClientLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  href: string;
};

export default function ClientLink({ href, onClick, target, ...props }: ClientLinkProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);

    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      target
    ) {
      return;
    }

    const destination = new URL(href, window.location.href);
    if (destination.origin !== window.location.origin) return;

    const current = new URL(window.location.href);
    if (destination.pathname === current.pathname && destination.search === current.search) return;

    event.preventDefault();
    window.history.pushState(null, '', `${destination.pathname}${destination.search}${destination.hash}`);
    window.scrollTo({ top: 0, left: 0 });
  }

  return <a href={href} target={target} {...props} onClick={handleClick} />;
}
