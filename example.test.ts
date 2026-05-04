@tailwind base;
@tailwind components;
@tailwind utilities;

/* Definition of the design system. All colors, gradients, fonts, etc should be defined here. 
All colors MUST be HSL.
*/

@layer base {
  :root {
    --background: 200 50% 97%;
    --foreground: 220 40% 15%;

    --brand-teal: 180 70% 45%;
    --brand-coral: 6 95% 68%;
    --brand-yellow: 45 100% 65%;
    --brand-purple: 260 75% 70%;
    --brand-mint: 150 65% 75%;
    --brand-sky: 200 90% 70%;

    --gradient-hero: linear-gradient(135deg, hsl(200 90% 92%) 0%, hsl(180 70% 90%) 50%, hsl(260 75% 92%) 100%);
    --gradient-primary: linear-gradient(135deg, hsl(180 70% 45%), hsl(200 90% 60%));
    --gradient-coral: linear-gradient(135deg, hsl(6 95% 68%), hsl(45 100% 65%));
    --gradient-purple: linear-gradient(135deg, hsl(260 75% 70%), hsl(200 90% 70%));

    --shadow-glow: 0 20px 60px -15px hsl(180 70% 45% / 0.4);
    --shadow-coral: 0 15px 40px -10px hsl(6 95% 68% / 0.5);
    --shadow-soft: 0 10px 30px -10px hsl(220 40% 30% / 0.15);

    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;

    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;

    --primary: 174 80% 38%;
    --primary-foreground: 0 0% 100%;
    --primary-glow: 174 90% 55%;

    --secondary: 220 20% 94%;
    --secondary-foreground: 222 47% 11%;

    --muted: 220 20% 94%;
    --muted-foreground: 220 10% 45%;

    --accent: 268 80% 62%;
    --accent-foreground: 0 0% 100%;

    --destructive: 0 84% 60%;
    --destructive-foreground: 0 0% 100%;

    --success: 142 70% 45%;
    --warning: 38 92% 55%;

    --gradient-cyan: linear-gradient(135deg, hsl(174 90% 45%), hsl(200 95% 55%));
    --gradient-violet: linear-gradient(135deg, hsl(268 80% 62%), hsl(290 80% 65%));
    --gradient-card: linear-gradient(140deg, hsl(0 0% 100% / 0.7), hsl(220 30% 98% / 0.4));
    --gradient-glow: radial-gradient(circle at 50% 0%, hsl(174 90% 55% / 0.18), transparent 60%);
    --shadow-elev: 0 10px 40px -12px hsl(222 47% 11% / 0.18);


    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 222.2 84% 4.9%;

    --radius: 0.5rem;

    --sidebar-background: 0 0% 98%;

    --sidebar-foreground: 240 5.3% 26.1%;

    --sidebar-primary: 240 5.9% 10%;

    --sidebar-primary-foreground: 0 0% 98%;

    --sidebar-accent: 240 4.8% 95.9%;

    --sidebar-accent-foreground: 240 5.9% 10%;

    --sidebar-border: 220 13% 91%;

    --sidebar-ring: 217.2 91.2% 59.8%;
  }

  .dark {
    --background: 222 47% 6%;
    --foreground: 210 40% 98%;

    --card: 222 40% 9%;
    --card-foreground: 210 40% 98%;

    --popover: 222 40% 9%;
    --popover-foreground: 210 40% 98%;

    --primary: 174 90% 50%;
    --primary-foreground: 222 47% 6%;
    --primary-glow: 174 100% 65%;

    --secondary: 222 30% 14%;
    --secondary-foreground: 210 40% 98%;

    --muted: 222 30% 14%;
    --muted-foreground: 220 15% 65%;

    --accent: 268 90% 70%;
    --accent-foreground: 222 47% 6%;

    --destructive: 0 75% 55%;
    --destructive-foreground: 0 0% 100%;

    --success: 142 70% 50%;
    --warning: 38 92% 60%;

    --border: 222 30% 16%;
    --input: 222 30% 16%;
    --ring: 174 90% 50%;

    --gradient-cyan: linear-gradient(135deg, hsl(174 95% 50%), hsl(200 95% 60%));
    --gradient-violet: linear-gradient(135deg, hsl(268 85% 65%), hsl(290 85% 70%));
    --gradient-card: linear-gradient(140deg, hsl(222 40% 11% / 0.85), hsl(222 40% 8% / 0.6));
    --gradient-glow: radial-gradient(circle at 50% 0%, hsl(174 95% 55% / 0.22), transparent 60%);
  }
}

@layer base {
  * {
    @apply border-border;
  }

  body {
    @apply bg-background text-foreground;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
  }
  h1, h2, h3, h4 {
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    letter-spacing: -0.02em;
  }
}

@layer utilities {
  .bg-gradient-hero { background: var(--gradient-hero); }
  .bg-gradient-primary { background: var(--gradient-primary); }
  .bg-gradient-coral { background: var(--gradient-coral); }
  .bg-gradient-purple { background: var(--gradient-purple); }
  .gradient-cyan { background: var(--gradient-cyan); }
  .gradient-violet { background: var(--gradient-violet); }
  .gradient-card { background: var(--gradient-card); }
  .gradient-glow { background: var(--gradient-glow); }
  .text-gradient {
    background: linear-gradient(135deg, hsl(var(--primary)), hsl(var(--accent)));
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }
  .shadow-glow { box-shadow: var(--shadow-glow); }
  .shadow-coral { box-shadow: var(--shadow-coral); }
  .shadow-soft { box-shadow: var(--shadow-soft); }
  .shadow-elev { box-shadow: var(--shadow-elev); }
  .glass {
    background: var(--gradient-card);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border: 1px solid hsl(var(--border));
  }
  .font-display { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; }
}

@keyframes float-slow {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-20px) rotate(5deg); }
}
@keyframes float-medium {
  0%, 100% { transform: translateY(0) translateX(0); }
  50% { transform: translateY(-15px) translateX(10px); }
}
@keyframes pulse-ring {
  0% { transform: scale(0.8); opacity: 0.8; }
  100% { transform: scale(2); opacity: 0; }
}
@keyframes spin-slow {
  to { transform: rotate(360deg); }
}
@keyframes heartbeat {
  0%, 100% { transform: scale(1); }
  10%, 30% { transform: scale(1.15); }
  20% { transform: scale(0.95); }
}
@keyframes blob {
  0%, 100% { border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%; }
  50% { border-radius: 30% 60% 70% 40% / 50% 60% 30% 60%; }
}
@keyframes slide-up {
  from { opacity: 0; transform: translateY(40px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes fade-in-scale {
  from { opacity: 0; transform: scale(0.9); }
  to { opacity: 1; transform: scale(1); }
}
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

.animate-float-slow { animation: float-slow 6s ease-in-out infinite; }
.animate-float-medium { animation: float-medium 4s ease-in-out infinite; }
.animate-pulse-ring { animation: pulse-ring 2s ease-out infinite; }
.animate-spin-slow { animation: spin-slow 20s linear infinite; }
.animate-heartbeat { animation: heartbeat 1.5s ease-in-out infinite; }
.animate-blob { animation: blob 8s ease-in-out infinite; }
.animate-slide-up { animation: slide-up 0.8s ease-out both; }
.animate-fade-in-scale { animation: fade-in-scale 0.6s ease-out both; }
