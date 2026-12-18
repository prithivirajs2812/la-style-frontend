// src/components/layout/AuthShell.jsx
// Persistent frame for /login and /register. It stays mounted while you switch between the two,
// so the backdrop never flashes; the form swaps instantly with no fade, slide or resize animation.
import { useOutlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import heroImage from '../../assets/doodle.svg';

export default function AuthShell() {
  const outlet = useOutlet();

  return (
    <div
      className="min-h-[90vh] flex items-center justify-center bg-top px-6 py-12 relative overflow-hidden"
      // fixed pixel size (not `cover`) so the doodle never rescales with the card height
      style={{ backgroundImage: `url(${heroImage})`, backgroundSize: '1600px auto', backgroundRepeat: 'repeat' }}
    >
      <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(107,33,168,0.92)_0%,rgba(236,30,99,0.92)_100%)]" />
      {/* plays only when arriving from another page (the shell stays mounted between login/register) */}
      <motion.div
        className="relative w-full max-w-md pop-card p-8"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        {outlet}
      </motion.div>
    </div>
  );
}
