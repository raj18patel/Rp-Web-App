import PrimaryModules from "@/modules";
import TopNavBar from "@/pages/Navbar";
import StockSearchSection from "@/pages/StockSearchSection";
import { objUser, setUserInfo } from "@/utilities/global";
import { connectWebSocket } from "@/utilities/websocket";
import { useEffect, useState } from "react";

export default function Dashboard() {
  useEffect(() => {
    setUserInfo();
    connectWebSocket();
    document.title = objUser.name;
  }, []);

  return (
    <div className="h-screen bg-gray-100">
      <TopNavBar />

      <div className="flex w-full h-[calc(100vh-40px)] bg-gray-200">
        <div className="flex w-1/4 p-4 h-full">
          <StockSearchSection />
        </div>
        <div className="flex w-3/4 p-4 h-full">
          <PrimaryModules />
        </div>
      </div>
    </div>
  );
}
