import { Link } from 'react-router-dom';
import { Github, Mail, Globe } from 'lucide-react';
import BrandLogo from './BrandLogo';

const Footer = () => {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <BrandLogo dark size="lg" />
            <p className="mt-3 text-sm font-medium text-indigo-300">
              Learn Smarter. Play Better. Score Higher.
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
              Quizify empowers students, educators, and institutions with interactive MCQ assessments,
              instant automatic evaluation, rich analytics, and real-time Socket.IO quiz competitions.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href="mailto:support@quizify.edu"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-slate-400 transition hover:bg-indigo-600 hover:text-white"
              >
                <Mail className="h-4 w-4" />
              </a>
              <a
                href="https://quizify.edu"
                target="_blank"
                rel="noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-slate-400 transition hover:bg-indigo-600 hover:text-white"
              >
                <Globe className="h-4 w-4" />
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-slate-400 transition hover:bg-indigo-600 hover:text-white"
              >
                <Github className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">Platform</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/explore" className="text-slate-400 transition hover:text-white">
                  Explore Quizzes
                </Link>
              </li>
              <li>
                <Link to="/join" className="text-slate-400 transition hover:text-white">
                  Join Live Quiz
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-slate-400 transition hover:text-white">
                  About Quizify
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-slate-400 transition hover:text-white">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">Roles</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/register?role=student" className="text-slate-400 transition hover:text-white">
                  Student Portal
                </Link>
              </li>
              <li>
                <Link to="/register?role=host" className="text-slate-400 transition hover:text-white">
                  Educator / Host Hub
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-slate-400 transition hover:text-white">
                  Administrator Console
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-7 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Quizify Education Platform. All rights reserved.</p>
          <p>Built with MERN Stack &amp; Socket.IO</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
