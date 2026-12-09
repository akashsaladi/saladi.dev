import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';

// Adapted from Rewamp-UI's MagneticPillNavbar: a pill that springs to the active tab.
// Changes: the tabs are router links, they fill the column like X's profile tabs, and
// the pill uses the theme's ink colour.
export default function MagneticTabs({ tabs, id = 'tabs' }) {
  return (
    <nav aria-label="Profile sections" className="flex gap-1 p-1.5">
      {tabs.map(({ to, label, end }) => (
        <NavLink key={to} to={to} end={end} preventScrollReset
          className={({ isActive }) =>
            `relative flex-1 rounded-full px-2 py-2.5 text-center text-[14px] font-semibold transition-colors duration-300 sm:text-[15px] ${
              isActive ? 'text-bg' : 'text-muted hover:bg-raised hover:text-ink'}`}>
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.span layoutId={`${id}-pill`} className="absolute inset-0 rounded-full bg-ink"
                  transition={{ type: 'spring', stiffness: 420, damping: 30 }} />
              )}
              <span className="relative">{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
