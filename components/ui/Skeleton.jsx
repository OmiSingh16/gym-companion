export default function Skeleton({ className = '', rounded = 'rounded-md' }) {
  return (
    <div
      aria-hidden="true"
      className={`bg-bg-elevated relative overflow-hidden ${rounded} ${className}`}
    >
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.4s_linear_infinite] bg-gradient-to-r from-transparent via-bg-hover to-transparent" />
      <style jsx global>{`
        @keyframes shimmer {
          100% { transform: translateX(100%); }
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-\\[shimmer_1\\.4s_linear_infinite\\] { animation: none !important; }
        }
      `}</style>
    </div>
  );
}