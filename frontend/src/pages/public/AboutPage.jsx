import { Link } from 'react-router-dom';
import { GraduationCap, Radio, ShieldCheck, BarChart3, ArrowRight } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';

const AboutPage = () => {
  return (
    <PublicLayout>
      <section className="hero-gradient border-b border-indigo-100/70 py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            About Quizify
          </span>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Making Learning Interactive Through Quizzes
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            Quizify is a full-stack educational SaaS platform engineered with the MERN Stack and
            Socket.IO. Our mission is to help students retain concepts faster through instant
            feedback, structured practice, and real-time competitive play.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {[
            {
              icon: GraduationCap,
              title: 'Designed for Students',
              desc: 'Intuitive quiz interfaces with countdown timers, question navigation palettes, instant scoring, explanations, and personal performance history.',
            },
            {
              icon: Radio,
              title: 'Built for Educators & Hosts',
              desc: 'Dynamic quiz builder supporting marks, difficulty levels, and instant Socket.IO live rooms with 6-digit PINs and shareable links.',
            },
            {
              icon: BarChart3,
              title: 'Actionable Analytics',
              desc: 'Powered by MongoDB aggregation pipelines and Recharts visualizations to highlight mastery across subjects and track growth over time.',
            },
            {
              icon: ShieldCheck,
              title: 'Secure & Fair Evaluation',
              desc: 'Correct answers are never sent before submission. Server-side evaluation, bcrypt hashing, JWT auth, and role-based access keep assessments honest.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="card p-7">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-12 rounded-3xl bg-slate-900 p-8 text-center text-white sm:p-10">
          <h2 className="text-2xl font-extrabold">Ready to start your first quiz?</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-slate-300">
            Create an account in seconds or explore our public quiz library right now.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/register" className="btn-primary">
              Create Free Account <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Browse Quizzes
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default AboutPage;
