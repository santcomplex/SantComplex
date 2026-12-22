import type { AnchorHTMLAttributes } from 'react';
import { Link } from 'react-router-dom';

type ClientLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  href: string;
};

export default function ClientLink({ href, onClick, target, ...props }: ClientLinkProps) {
  return <Link to={href} target={target} {...props} onClick={onClick} />;
}
