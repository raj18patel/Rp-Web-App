"use client";

import { useEffect } from "react";
import Login from "@/pages/Login";

import "../styles/globals.css";
import "primereact/resources/themes/lara-light-cyan/theme.css";
import "primeicons/primeicons.css";

import "primereact/resources/primereact.min.css";
import { Storages } from "@/utilities/global";

export default function Home() {
  useEffect(() => {
    Storages.Cookie.removeAll();
    Storages.Local.removeAll();
    Storages.Session.removeAll();

    document.title = "RP Web App";
  }, []);

  return (
    <div className="">
      <Login />
    </div>
  );
}
