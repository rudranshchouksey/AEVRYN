import { Logo } from "@/components/brand/logo";

/** The frame around pages for people who aren't signed in: the logo beside one short form. */
export function SignedOutPage({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-1">
      {/* Always Ivory: the logo's ink wordmark can't be read on a dark ground. */}
      <div className="surface-ivory flex items-center justify-center border-b border-line bg-canvas px-gutter py-10 lg:border-b-0 lg:border-r">
        <Logo variant="stacked" eager className="h-28 lg:h-56" />
      </div>
      <div className="flex justify-center bg-surface px-gutter py-12 lg:items-center">
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </main>
  );
}
