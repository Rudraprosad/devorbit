import { useProgress } from "@react-three/drei";
import { useEffect, useState } from "react";
import { gsap } from "gsap";

export default function AppLoader() {
  const { progress, active, total } = useProgress();
  const [visible, setVisible] = useState(true);
  const [fakeProgress, setFakeProgress] = useState(0);

  useEffect(() => {
    // If there's nothing to load (total === 0), or everything finished loading
    if (!active && (progress === 100 || total === 0)) {
      let current = 0;
      const interval = setInterval(() => {
        current += 5; // Fast fake loading speed when no models exist
        if (current >= 100) {
          current = 100;
          clearInterval(interval);
          setTimeout(() => {
            gsap.to(".loader-screen", {
              opacity: 0,
              duration: 1,
              onComplete: () => setVisible(false),
            });
          }, 400); // Short delay before fading out
        }
        setFakeProgress(current);
      }, 20);

      return () => clearInterval(interval);
    }
  }, [active, progress, total]);

  if (!visible) return null;

  // Utilize real progress if there are external assets, otherwise lean on fake completion
  const currentProgress = total > 0 ? progress : fakeProgress;

  return (
    <div className="loader-screen fixed inset-0 z-[9999] bg-[#0a0a0a] flex flex-col items-center justify-center text-white">

      {/* Logo / Brand */}
      <h1 className="text-3xl font-black mb-6 tracking-widest">
        FREELANCER
      </h1>

      {/* Progress Bar */}
      <div className="w-64 h-[2px] bg-gray-700 overflow-hidden">
        <div
          className="h-full bg-white transition-all duration-200 ease-out"
          style={{ width: `${currentProgress}%` }}
        />
      </div>

      {/* Percentage */}
      <p className="mt-4 text-sm tracking-widest">
        Loading {currentProgress.toFixed(0)}%
      </p>

      {/* Optional animated dots */}
      <div className="flex gap-1 mt-2">
        <span className="animate-bounce">.</span>
        <span className="animate-bounce delay-100">.</span>
        <span className="animate-bounce delay-200">.</span>
      </div>
    </div>
  );
}