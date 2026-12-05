import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container empty not-found">
      <h1>404</h1>
      <h2>Page not found</h2>
      <p>The page you are looking for doesn&apos;t exist or has moved.</p>
      <Link to="/" className="btn btn-primary">Back to Home</Link>
    </div>
  );
}
