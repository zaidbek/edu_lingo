export default function Card({ children, className = '', hover = false, ...props }) {
  return (
    <div
      className={`card p-5 animate-fadeIn ${hover ? 'transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-soft' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
