import Glass from './Glass.jsx';

export default function GlassButton({ children, className = '', ...rest }) {
  return <button type="button" className={`glass-btn ${className}`} {...rest}><Glass bezel={18} depth={20} blur={1.4} split={0.1} /><span>{children}</span></button>;
}
