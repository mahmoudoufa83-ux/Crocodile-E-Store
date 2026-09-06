import {
  useEffect,
  useRef,
  useState,
} from "react";

import type { ReactNode } from "react";

import "../../styles/Reveal.css";

/*
 * =========================
 * REVEAL
 * =========================
 *
 * Component قابل لإعادة الاستخدام،
 * بيلف حوالين أي عنصر (قسم، كارت، عنوان...)
 * ويخليه يظهر بحركة ناعمة (fade + slide up)
 * لما يوصله المستخدم بالسكرول.
 *
 * بيستخدم IntersectionObserver المدمج
 * في المتصفح، من غير أي مكتبة خارجية.
 */

function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref =
    useRef<HTMLDivElement | null>(null);

  const [isVisible, setIsVisible] =
    useState(false);

  useEffect(() => {
    const node = ref.current;

    if (!node) {
      return;
    }

    const observer =
      new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setIsVisible(true);

              observer.unobserve(
                entry.target
              );
            }
          });
        },
        {
          threshold: 0.15,
          rootMargin:
            "0px 0px -60px 0px",
        }
      );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${
        isVisible ? "reveal-visible" : ""
      } ${className}`}
      style={{
        transitionDelay: `${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

export default Reveal;