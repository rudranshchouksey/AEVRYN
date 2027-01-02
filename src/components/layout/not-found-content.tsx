import { ButtonLink } from "@/components/ui/button";

/** The public 404 message, without any shell. Shared by both not-found files so they can't drift apart. */
export function NotFoundContent() {
  return (
    <section className="paper container-site flex min-h-[80dvh] flex-col justify-center pt-32 pb-section-sm">
      <p className="eyebrow text-fg-muted">404 · Not found</p>
      <h1 className="mt-6 max-w-[16ch] text-display-lg">
        This page hasn’t been <span className="emphasis">made</span> yet.
      </h1>
      <p className="mt-6 max-w-prose text-lede text-fg-muted">
        The link may be out of date, or the page is still being built.
      </p>
      <div className="mt-10">
        <ButtonLink href="/">Back to home</ButtonLink>
      </div>
    </section>
  );
}
