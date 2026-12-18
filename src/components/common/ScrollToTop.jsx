// src/components/ScrollToTop.jsx

import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import useImageMorphStore from "../../store/useImageMorphStore";

export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    // a flying product image needs the page to be at the top, so jump instead of gliding
    const morphing = !!useImageMorphStore.getState().active;
    window.scrollTo({
      top: 0,
      behavior: morphing ? "auto" : "smooth",
    });
  }, [pathname]);

  return null;
}