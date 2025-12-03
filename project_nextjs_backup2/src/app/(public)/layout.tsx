import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
};

export default function PublicLayout({ children }: Props) {
  // Simple passthrough layout for public pages
  // Individual pages (auth, article view) handle their own layout
  return <>{children}</>;
}

