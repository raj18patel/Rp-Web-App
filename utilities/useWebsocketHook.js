"use client";

/* eslint eqeqeq: "off", no-tabs: "off", indent: "off", react/jsx-indent: "off", semi: "off", comma-dangle: "off", quotes: "off", space-before-function-paren: "off", jsx-quotes: "off", react/jsx-indent-props: "off", react/jsx-closing-bracket-location: "off", array-callback-return: "off", object-shorthand: "off", multiline-ternary: "off", camelcase: "off" */

// Imports
import { useEffect, useState } from "react";

export const useSubscribeHook = () => {
  const [reRender, setReRender] = useState(true);

  useEffect(() => {
    const handleRerendering = () => setReRender((a) => !a);
    document.addEventListener("priceUpdate", handleRerendering);

    return () => document.removeEventListener("priceUpdate", handleRerendering);
  }, []);

  return reRender;
};
