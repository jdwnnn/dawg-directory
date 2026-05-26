import { ExternalLink, Link as LinkIcon, ShieldCheck, Search, Database } from 'lucide-react'
import { motion } from 'framer-motion'
import { fadeInUp, containerVariants, itemVariants } from '../animations/variants'

const creator = {
  name: 'DawgDirectory Creator',
  role: 'CIS Student here at Tech hope this helps. GO DAWGS!!!',
  linkedin: 'https://www.linkedin.com/in/jeremiah-winford/',
  headshot: '/headshot.png',
  bio: 'I built DawgDirectory to make Louisiana Tech easier to navigate. The goal is simple: students should be able to describe a problem in normal language and quickly find the office, person, source, and next step that can actually help.',
}

export default function About() {
  return (
    <div className="min-h-screen">
      <section className="border-b border-white/10 bg-obsidian-800/20 px-4 sm:px-6 py-14">
        <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="max-w-5xl mx-auto">
          <p className="section-label mb-3">About</p>
          <h1 className="font-display text-4xl sm:text-6xl font-light text-cream-100 mb-4">
            Built for students who just need the right door.
          </h1>
          <p className="max-w-2xl text-cream-400/70 leading-relaxed">
            DawgDirectory is an unofficial student-built routing layer for Louisiana Tech University public directory information.
            It organizes official public records, adds source verification, and turns common student questions into useful contact paths.
          </p>
        </motion.div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
          {[
            {
              icon: Search,
              title: 'Student-first search',
              body: 'Searches like FAFSA, parking tickets, housing issue, business advising, or transcripts should point to offices and contacts, not just alphabetical names.',
            },
            {
              icon: Database,
              title: 'Real public-source data',
              body: 'Records are imported from official Louisiana Tech public pages and tracked with source URLs, verification dates, confidence levels, and import batches.',
            },
            {
              icon: ShieldCheck,
              title: 'Careful by design',
              body: 'DawgDirectory does not invent missing phone numbers, emails, titles, or office locations. When data is uncertain, the system should flag it for review.',
            },
          ].map(item => (
            <motion.div key={item.title} variants={itemVariants} className="card p-5">
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-xl bg-navy-800/60 border border-white/10 flex items-center justify-center flex-shrink-0">
                  <item.icon className="w-5 h-5 text-navy-300" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-cream-100 mb-1">{item.title}</h2>
                  <p className="text-sm leading-relaxed text-cream-400/70">{item.body}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        <motion.aside variants={fadeInUp} initial="hidden" animate="visible" className="card p-6 h-fit">
          <div className="w-24 h-24 rounded-2xl overflow-hidden bg-maroon-900/30 border border-maroon-700/30 mb-5">
            {creator.headshot ? (
              <img src={creator.headshot} alt={creator.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-3xl font-display text-cream-100">
                DD
              </div>
            )}
          </div>
          <h2 className="text-xl font-semibold text-cream-100">{creator.name}</h2>
          <p className="text-sm text-cream-500/70 mb-4">{creator.role}</p>
          <p className="text-sm leading-relaxed text-cream-400/70 mb-5">{creator.bio}</p>
          {creator.linkedin ? (
            <a href={creator.linkedin} target="_blank" rel="noopener noreferrer" className="btn-primary w-full justify-center">
              <LinkIcon className="w-4 h-4" />
              LinkedIn
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : (
            <div className="rounded-xl border border-white/10 bg-obsidian-900/70 p-3 text-xs text-cream-500/70">
              Add your LinkedIn URL and headshot path in <span className="text-cream-300">src/pages/About.tsx</span>.
            </div>
          )}
        </motion.aside>
      </section>
    </div>
  )
}
