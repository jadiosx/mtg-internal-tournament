import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center h-96 gap-6">
      <p className="font-cinzel-deco text-7xl text-gold">404</p>
      <h1 className="font-cinzel font-bold text-2xl text-white">Page Not Found</h1>
      <p className="text-gray-500 font-inter">The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn-gold px-6 py-3 font-cinzel font-bold uppercase tracking-widest text-black bg-gold hover:bg-gold-light rounded transition-all">
        ← Back to Tournaments
      </Link>
    </div>
  )
}
