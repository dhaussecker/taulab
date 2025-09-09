import logoUrl from "@assets/BIRD LOGO (3)_1757190620508.jpg";

export default function Logo({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <img 
      src={logoUrl}
      alt="TAUlab Logo" 
      className={className}
      style={{ objectFit: 'contain' }}
    />
  );
}
