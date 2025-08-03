"use client";

import eventEmitter from "@/utilities/eventEmitter";
import axios from "axios";
import { Button } from "primereact/button";
import { getChangeInRupees, Storages } from "@/utilities/global";
import { useCallback, useEffect, useState } from "react";
import { ApiEndpoints, Exchanges } from "@/utilities/constants";
import { apiBaseUrl, getStandardApiHeaders } from "@/utilities/global";
import OrderForm from "@/pages/OrderForm";
import { Dialog } from "primereact/dialog";
import News from "@/modules/dashboard/News";

export default function ScripDetails() {
  const [state, setState] = useState("NseCm2885");
  const [scrip, setScrip] = useState({});

  const [exchange, setExchange] = useState("NseCm");
  const [favorite, setFavorite] = useState(false);

  const [orderForm, setOrderForm] = useState(null);
  const [visible, setVisible] = useState(false);
  const [buy, setBuy] = useState(true);

  const scripDetails = async () => {
    try {
      console.log(state);

      const response = await axios.post(
        apiBaseUrl + ApiEndpoints.scripDetails,
        {},
        {
          headers: getStandardApiHeaders(),
          params: {
            TokenID: state,
          },
        }
      );

      setScrip(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const openScripDetails = useCallback((value) => {
    if (value === 1) {
      const tokenID = Storages.Cookie.get("NewScripTokenId");

      if (typeof tokenID === "string") {
        setState(tokenID);
        eventEmitter.emit("openScripDetails", 0);
      }
    }
  }, []);

  const headerStyle = (scrip) => {
    console.log(scrip);
    return (
      <div className="flex flex-row justify-content-end">
        <span>{scrip.name}</span>
      </div>
    );
  };

  useEffect(() => {
    scripDetails();
  }, [state]);

  useEffect(() => {
    eventEmitter.subscribe("openScripDetails", openScripDetails);
  }, []);

  useEffect(() => {
    openScripDetails(1);
  }, [Storages.Cookie.get("NewScripTokenId")]);

  return (
    <div>
      <div className="flex  p-3 w-full justify-between rounded-md bg-white shadow-sm">
        {/* Left Section */}
        <div className="flex flex-col space-y-1">
          <div className="flex space-x-2">
            <h2 className="text-lg font-semibold">{scrip?.scrip?.symbol}</h2>
            <small className="text-gray-500">
              {Exchanges[scrip?.scrip?.exchange]}
            </small>
          </div>
          <div className="flex items-center space-x-2">
            <div className="text-red-600 font-semibold text-sm flex items-center">
              <i className="text-black not-italic text-sm">
                {scrip?.depth?.ltp}
              </i>
            </div>
            <div className="text-green-600 text-sm font-medium">
              {getChangeInRupees(
                scrip?.scrip?.exchange,
                scrip?.depth?.ltp,
                scrip?.depth?.close
              )}{" "}
              (0.56%)
            </div>
          </div>
        </div>

        <div className="flex flex-col space-x-2 gap-1 align-items-end">
          {/* Exchange Toggle Buttons */}
          <div className="flex flex-row gap-1 rounded text-xs">
            <Button
              label="NseCm"
              disabled={Exchanges[scrip?.scrip?.exchange] === "NseCm"}
              className={`text-xs ${
                Exchanges[scrip?.scrip?.exchange] === "NseCm"
                  ? "bg-blue-400 text-white"
                  : "bg-gray-100 text-black"
              }  !text-s !px-3 !py-1 !h-8`}
              onClick={() =>
                setState("NseCm" + scrip?.scrip?.iop_exchange_token)
              }
            />

            <Button
              label="Bse"
              disabled={Exchanges[scrip?.scrip?.exchange] === "Bse"}
              className={`text-xs ${
                Exchanges[scrip?.scrip?.exchange] === "Bse"
                  ? "bg-gray-100 text-black"
                  : "bg-blue-400 text-white"
              }  !text-s !px-3 !py-1 !h-8`}
              onClick={() => setState("Bse" + scrip?.scrip?.iop_exchange_token)}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-row gap-1 space-x-2">
            <button
              onClick={() => {
                setOrderForm(scrip);
                setVisible(true);
                setBuy(true);
              }}
              className="bg-green-500 px-1 border  text-white  hover:bg-green-300"
            >
              Buy
            </button>

            <button
              className="bg-red-500 px-1 border rounded
             text-white  hover:bg-red-400"
              onClick={() => {
                setOrderForm(scrip);
                setVisible(true);
                setBuy(false);
              }}
            >
              Sell
            </button>
          </div>
          <Dialog
            header={() => headerStyle(orderForm.scrip)}
            visible={visible}
            style={{ width: "80%" }}
            onHide={() => {
              if (!visible) return;
              setVisible(false);
            }}
          >
            {orderForm !== null && (
              <OrderForm
                m={orderForm.scrip}
                setVisible={setVisible}
                buyState={buy}
                pr={orderForm.depth}
              />
            )}
          </Dialog>
        </div>
      </div>
      <div className="flex flex-col mt-10">
        <News />
      </div>
    </div>
  );
}
