"use client";

import { ExchangeIds, WebsocketIndices } from "@/utilities/constants";
import {
  extractOnlyNumbers,
  extractOnlyStrings,
  getIndiceNameByTokenId,
  Storages,
} from "@/utilities/global";
import { useSubscribeHook } from "@/utilities/useWebsocketHook";
import { indexesList, setWSIndices } from "@/utilities/warehouse";
import { sendWebSocketMessage } from "@/utilities/websocket";
import { CirclePlus } from "lucide-react";
import { Button } from "primereact/button";
import { MegaMenu } from "primereact/megamenu";
import { Toast } from "primereact/toast";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import {
  apiBaseUrl,
  getChangeInPercentage,
  getChangeInRupees,
  getClientID,
  getStandardApiHeaders,
} from "./../utilities/global";

import { ApiEndpoints } from "./../utilities/constants";
import { Menu } from "primereact/menu";
import { Menubar } from "primereact/menubar";
export default function TopNavBar() {
  const menuLeft = useRef(null);
  const toast = useRef(null);
  const router = useRouter();
  useSubscribeHook();

  const [data, setData] = useState(new Map());
  const [indices, setIndices] = useState([]);
  const [selectedIndices, setSelectedIndices] = useState(new Map());

  function subscribeWebSocket(source) {
    source.forEach((_, key) => {
      const exchange = extractOnlyStrings(key);
      const token = extractOnlyNumbers(key);

      sendWebSocketMessage("Subscribe", "Indices", {
        a: "index",
        x: exchange,
        v: [token],
      });
    });

    Storages.Cookie.set("IsSubscribed", true);
  }

  async function logout() {
    try {
      const response = await axios.post(
        apiBaseUrl + ApiEndpoints.logout,
        {},
        {
          headers: getStandardApiHeaders(),
          params: { ClientID: getClientID() },
        }
      );

      if (response.status === 200) {
        router.replace("./");
      }
    } catch (error) {
      console.log(error);
    }
  }

  function applyIndices() {
    data.forEach((_, key) => {
      const exchange = extractOnlyStrings(key);
      const token = extractOnlyNumbers(key);

      setWSIndices({
        exchange: ExchangeIds[exchange],
        token,
        value: 0,
        open: 0,
        high: 0,
        low: 0,
        close: 0,
        lut: 0,
      });
    });

    setSelectedIndices(new Map(data));
    subscribeWebSocket(data);

    Storages.Local.set("Indices", JSON.stringify([...data]));
  }

  function handleMenuClick(_, value) {
    setData((prev) => {
      const tokenId = value.exchange + value.token;
      const copy = new Map(prev);

      if (copy.has(tokenId)) {
        copy.delete(tokenId);
      } else {
        copy.set(tokenId, value);
      }

      return copy;
    });
  }

  useEffect(() => {
    const finalItems = Object.values(WebsocketIndices).map((m) => ({
      isSelected: false,
      label: m.name,
      command: (e) => handleMenuClick(e, m),
    }));

    setIndices([{ items: finalItems }]);

    const lsIndices = Storages.Local.get("Indices");
    if (lsIndices) {
      const objIndices = JSON.parse(lsIndices);
      const mapIndices = new Map(objIndices);

      setData(mapIndices);
      setSelectedIndices(mapIndices);
      subscribeWebSocket(mapIndices);
    }
  }, []);

  return (
    <div className="flex justify-between items-center px-6 h-10 shadow-md bg-white">
      <Toast ref={toast} />

      {/* Logo + Market Status */}
      <div className="flex w-1/5 items-center gap-4">
        <div className="text-2xl font-bold text-primary">RP Trading App</div>
      </div>

      {/* Quick Access Buttons */}
      <div className="flex w-4/5 justify-between items-center">
        {Object.entries(indexesList).map(([key, value], i) => {
          const showBorder =
            i !== selectedIndices.size - 1
              ? "block h-10 border-2 border-r-2 border-r-blue-500"
              : "hidden";

          // If value is an error object, render fallback
          if (
            value &&
            typeof value === "object" &&
            "message" in value &&
            "name" in value &&
            "code" in value
          ) {
            console.error("Skipping error object in indexesList:", value);
            return (
              <div
                key={i}
                className="flex w-full justify-center items-center font-bold text-red-500"
              >
                <span>Error loading index data</span>
              </div>
            );
          }

          return (
            <div
              key={i}
              className="flex w-full justify-center items-center font-bold text-blue-500"
            >
              <div className="flex w-full justify-center space-x-5 items-center">
                <span>{String(getIndiceNameByTokenId(key))}</span>
                <span>
                  <span
                    className={
                      value?.changeInRupeesColour
                        ? "text-green-500"
                        : "text-red-500"
                    }
                  >
                    {value?.changeInRupeesColour ? "▲" : "▼"}
                  </span>
                  <span
                    className={
                      value?.changeInRupeesColour
                        ? "text-green-500"
                        : "text-red-500"
                    }
                  >
                    {value?.value !== undefined ? String(value.value) : "-"}
                  </span>
                </span>
                <span>
                  {value?.changeInRupees !== undefined
                    ? value.changeInRupees > 0
                      ? `+${String(value.changeInRupees)}`
                      : String(value.changeInRupees)
                    : "-"}
                </span>
              </div>
              <Button
                size="small"
                icon={"pi pi-times text-red-600"}
                className="p-button-sm font-extrabold"
                onClick={() => {
                  removeScripToWatchlist(scrip);
                }}
                tooltip="Remove from Watchlist"
                style={{ fontSize: "12px", padding: "4px 8px" }}
              />
              <span className={showBorder} />
            </div>
          );
        })}
      </div>

      <div className="card">
        <Menubar
          model={indices}
          onClick={() => {
            if (data.size > 4) {
              toast.current.show({
                severity: "error",
                summary: "Error",
                detail: "Only 4 are allowed",
                life: 3000,
              });
            } else {
              applyIndices();
            }
          }}
        />
      </div>

      {/* <MegaMenu
        model={indices}
        submenuIcon={<CirclePlus />}
        className="!bg-transparent !shadow-none !border-none"
        end={
          <Button
            icon="pi pi-check"
            size="small"
            className="p-button p-button-secondary !text-xs !px-1.5 !py-1 !h-7 "
            style={{ minHeight: "unset", fontSize: "1px" }}
            onClick={() => {
              if (data.size > 4) {
                toast.current.show({
                  severity: "error",
                  summary: "Error",
                  detail: "Only 4 are allowed",
                  life: 3000,
                });
              } else {
                applyIndices();
              }
            }}
          />
        }
      /> */}

      <Button
        size="small"
        icon={"pi pi-sign-out text-white-600"}
        className="p-button-sm font-extrabold"
        onClick={() => {
          logout();
        }}
        style={{ fontSize: "12px", padding: "4px 8px" }}
      />
    </div>
  );
}
