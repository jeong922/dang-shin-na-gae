export const FacilitiesSkeleton = () => (
  <div className='mt-4' role='status'>
    <span className='sr-only'>주변 시설을 찾고 있어요.</span>
    <div aria-hidden='true' className='space-y-1 divide-y divide-border motion-safe:animate-pulse'>
      {['w-28', 'w-40', 'w-24'].map((width) => (
        <div key={width} className='flex items-center gap-2.5 px-3 py-2.5'>
          <div className='size-7 shrink-0 rounded-full bg-border' />
          <div className='min-w-0 flex-1 space-y-2 py-1'>
            <div className={`h-3.5 max-w-full rounded bg-border ${width}`} />
            <div className='h-3 w-12 rounded bg-border' />
          </div>
          <div className='h-3 w-24 shrink-0 rounded bg-border' />
        </div>
      ))}
    </div>
  </div>
);
