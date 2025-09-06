export default function Logo({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg 
      viewBox="0 0 800 600" 
      className={className}
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Bird silhouette inspired by the uploaded logo */}
      <g fill="currentColor">
        {/* Wing feathers - multiple lines radiating */}
        <circle cx="140" cy="60" r="8" />
        <rect x="148" y="60" width="80" height="4" rx="2" />
        
        <circle cx="130" cy="80" r="8" />
        <rect x="138" y="80" width="90" height="4" rx="2" />
        
        <circle cx="125" cy="100" r="8" />
        <rect x="133" y="100" width="95" height="4" rx="2" />
        
        <circle cx="120" cy="120" r="8" />
        <rect x="128" y="120" width="100" height="4" rx="2" />
        
        <circle cx="115" cy="140" r="8" />
        <rect x="123" y="140" width="105" height="4" rx="2" />
        
        <circle cx="110" cy="160" r="8" />
        <rect x="118" y="160" width="110" height="4" rx="2" />
        
        <circle cx="105" cy="180" r="8" />
        <rect x="113" y="180" width="115" height="4" rx="2" />
        
        <circle cx="100" cy="200" r="8" />
        <rect x="108" y="200" width="120" height="4" rx="2" />
        
        <circle cx="95" cy="220" r="8" />
        <rect x="103" y="220" width="125" height="4" rx="2" />
        
        <circle cx="90" cy="240" r="8" />
        <rect x="98" y="240" width="130" height="4" rx="2" />
        
        <circle cx="85" cy="260" r="8" />
        <rect x="93" y="260" width="135" height="4" rx="2" />
        
        <circle cx="80" cy="280" r="8" />
        <rect x="88" y="280" width="140" height="4" rx="2" />
        
        <circle cx="75" cy="300" r="8" />
        <rect x="83" y="300" width="145" height="4" rx="2" />
        
        <circle cx="70" cy="320" r="8" />
        <rect x="78" y="320" width="150" height="4" rx="2" />
        
        <circle cx="65" cy="340" r="8" />
        <rect x="73" y="340" width="155" height="4" rx="2" />
        
        <circle cx="60" cy="360" r="8" />
        <rect x="68" y="360" width="160" height="4" rx="2" />

        {/* Bird body - connecting the wing to form a bird shape */}
        <path d="M 228 160 Q 400 140 600 200 Q 700 220 780 240 L 780 380 Q 600 360 400 340 Q 228 320 228 160 Z" />
        
        {/* Base line */}
        <rect x="60" y="380" width="720" height="8" rx="4" />
      </g>
    </svg>
  );
}
