export default function StationsPage() {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-6">
      <p className="col-span-full p-8 text-center text-muted">
        No stations configured. Open Settings to add one.
      </p>
    </div>
  );
}
