export function AdPreview(props: {
  title: string;
  description: string;
  ctaLabel: string;
  targetUrl: string;
  creativeAssetUrl?: string | null;
  creativeAlt?: string;
}) {
  const validTargetUrl = getSafeHttpUrl(props.targetUrl);
  const creativeAlt = props.creativeAlt ?? `${props.title} creative`;

  return (
    <article aria-label={`Ad preview: ${props.title}`} className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex h-24 w-full shrink-0 items-center justify-center overflow-hidden rounded-md bg-mist text-xs font-medium text-steel sm:h-20 sm:w-28">
          {props.creativeAssetUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img alt={creativeAlt} className="h-full w-full object-cover" src={props.creativeAssetUrl} />
          ) : (
            "Logo"
          )}
        </div>
        <div className="min-w-0">
          <h3 className="break-words font-semibold text-ink">{props.title}</h3>
          <p className="mt-1 break-words text-sm leading-6 text-steel">{props.description}</p>
          {validTargetUrl ? (
            <a
              className="mt-3 inline-flex rounded-md bg-moss px-3 py-1.5 text-sm font-medium text-white transition hover:bg-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
              href={validTargetUrl}
            >
              {props.ctaLabel}
            </a>
          ) : (
            <span
              aria-disabled="true"
              className="mt-3 inline-flex cursor-not-allowed rounded-md bg-slate-200 px-3 py-1.5 text-sm font-medium text-slate-500"
              role="button"
            >
              {props.ctaLabel}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

function getSafeHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}
