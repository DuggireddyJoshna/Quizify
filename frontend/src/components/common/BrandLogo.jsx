import { Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

const BrandLogo = ({ size = 'md', to = '/', dark = false }) => {
  const boxSize = size === 'lg' ? 'h-11 w-11' : size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const iconSize = size === 'lg' ? 'h-6 w-6' : size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const textSize = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group focus:outline-none">
      <span
        className={`${boxSize} flex items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/25 transition-transform duration-200 group-hover:scale-105`}
      >
        <Zap className={`${iconSize} fill-white`} />
      </span>
      <span
        className={`${textSize} font-extrabold tracking-tight ${
          dark ? 'text-white' : 'text-slate-900'
        }`}
      >
        Quiz<span className={dark ? 'text-indigo-300' : 'text-indigo-600'}>ify</span>
      </span>
    </Link>
  );
};

export default BrandLogo;
