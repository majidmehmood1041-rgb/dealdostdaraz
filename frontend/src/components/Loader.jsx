export default function Loader({ full }) {
  return (
    <div className={full ? 'loader loader-full' : 'loader'} role="status" aria-label="Loading">
      <span className="spinner" />
    </div>
  );
}
