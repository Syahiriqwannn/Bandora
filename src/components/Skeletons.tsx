const bar = "animate-pulse rounded-md bg-card";

function Shell({ children, className = "wrap pt-14" }: { children: React.ReactNode; className?: string }) {
  return <div role="status" aria-label="Loading" className={className}>{children}</div>;
}
function Title() {
  return (<><div className={`${bar} h-3 w-24`} /><div className={`${bar} mt-4 h-11 w-64 max-w-full`} /></>);
}

export function GridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i}><div className={`${bar} aspect-square !rounded-xl`} /><div className={`${bar} mt-3 h-4 w-3/4`} /><div className={`${bar} mt-2 h-3 w-1/2`} /></div>
      ))}
    </div>
  );
}

export function ListingSkeleton() {
  return <Shell><Title /><div className="mt-10"><GridSkeleton /></div></Shell>;
}

export function RowsSkeleton() {
  return (
    <Shell>
      <Title />
      <div className="mt-10 space-y-3">{Array.from({ length: 8 }, (_, i) => <div key={i} className={`${bar} h-16`} />)}</div>
    </Shell>
  );
}

export function DetailSkeleton() {
  return (
    <Shell>
      <div className="grid gap-10 md:grid-cols-[minmax(0,22rem)_1fr] md:items-center">
        <div className={`${bar} aspect-square !rounded-xl`} />
        <div><Title /><div className={`${bar} mt-6 h-4 w-full max-w-md`} /><div className={`${bar} mt-3 h-4 w-2/3 max-w-sm`} /><div className={`${bar} mt-10 h-24 w-full`} /></div>
      </div>
      <div className="mt-14 space-y-3">{Array.from({ length: 5 }, (_, i) => <div key={i} className={`${bar} h-12`} />)}</div>
    </Shell>
  );
}

export function HomeSkeleton() {
  return (
    <Shell className="wrap py-16">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div><Title /><div className={`${bar} mt-6 h-4 w-full max-w-md`} /><div className={`${bar} mt-8 h-11 w-40 !rounded-full`} /></div>
        <div className="grid grid-cols-2 gap-4">{Array.from({ length: 4 }, (_, i) => <div key={i} className={`${bar} aspect-square !rounded-xl`} />)}</div>
      </div>
    </Shell>
  );
}

export function AdminSkeleton() {
  return (
    <Shell className="">
      <div className={`${bar} h-11 w-56`} />
      <div className="mt-8 space-y-3">{Array.from({ length: 7 }, (_, i) => <div key={i} className={`${bar} h-12`} />)}</div>
    </Shell>
  );
}
