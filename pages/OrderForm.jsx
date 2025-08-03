import React, { useEffect, useState } from "react";
import { Button } from "primereact/button";
import { InputNumber } from "primereact/inputnumber";
import { InputSwitch } from "primereact/inputswitch";
import { ToggleButton } from "primereact/togglebutton";
import { Dropdown } from "primereact/dropdown";

import {
  apiBaseUrl,
  getChangeInPercentage,
  getChangeInRupees,
  getClientID,
  getDecimalByExchange,
  getStandardApiHeaders,
} from "./../utilities/global";

import axios from "axios";
import { ApiEndpoints, ExchangeIds, Exchanges } from "./../utilities/constants";

export const exchangeOptions = ["NseCm", "Bse"];
export default function OrderForm({
  m,
  setVisible,
  buyState = true,
  pr,
  NseState = 0,
}) {
  const [quantity, setQuantity] = useState(1);
  const [price, setPrice] = useState(pr.ltp);
  const [isBuy, setIsBuy] = useState(buyState);

  const [exchange, setExchange] = useState(Exchanges[m.exchange]);
  const [orderType, setOrderType] = useState("MKT");
  const [product, setProduct] = useState("Normal");
  const [validity, setValidity] = useState("Day");
  const [triggerPrice, setTriggerPrice] = useState(0);
  const [disclosedQty, setDisclosedQty] = useState(0);
  const [AMO, setAMO] = useState(false);

  const productOptions = ["Normal", "Intraday", "CNC", "MTF"];
  const orderTypes = ["Limit", "SL", "MKT"];
  const validityOptions = ["Day", "IOC"];

  async function placeNewOrder() {
    const orderData = {
      exchange: ExchangeIds[exchange],
      token: m.token,
      side: isBuy ? "Buy" : "Sell",
      protection: "1",
      qty: quantity,
      price,
      client: getClientID(),
      book: "RL",
      trigger: 0,
      disc_qty: 0,
      product,
      validity,
      gtd: "",
      order_flag: 0,
    };
    try {
      const res = await axios.post(
        apiBaseUrl + ApiEndpoints.newOrder,
        orderData,
        {
          headers: getStandardApiHeaders(),
        }
      );

      if (res.status === 200) {
        const res = await axios.post(
          apiBaseUrl + ApiEndpoints.allOrders,
          {},
          {
            headers: getStandardApiHeaders(),
            params: { ClientID: getClientID() },
          }
        );

        console.log(res.data);
      }
    } catch (err) {
      console.error("Order placement failed:", err);
    } finally {
      setVisible(false);
    }
  }

  return (
    <div className="w-full space-y-7">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="m-0 text-2xl font-bold">{m.symbol}</h2>
          <small className="text-500">{exchange}</small>
        </div>
        <div className="text-right">
          <span className="text-green-600 font-bold text-xl">
            {Number(pr.ltp).toFixed(
              getDecimalByExchange(Exchanges[m.exchange])
            )}
          </span>
          <br />
          <span className="text-red-500 text-sm">
            {getChangeInRupees(Exchanges[m.exchange], pr.ltp, pr.close)}
            {getChangeInPercentage(pr.ltp, pr.close)}
          </span>
        </div>
      </div>

      {/* Tabs & Actions */}
      <div className="flex w-full justify-between space-x-16">
        <div className="flex gap-5 justify-start w-full">
          <Button
            label="Buy"
            className={`${
              isBuy ? "p-button-primary" : "p-button-outlined"
            }  !text-sm !px-3 !py-1 !h-10`}
            onClick={() => setIsBuy(true)}
          />
          <Button
            label="Sell"
            className={`${
              !isBuy ? "p-button-danger" : "p-button-outlined"
            }  !text-sm !px-3 !py-1 !h-10`}
            onClick={() => setIsBuy(false)}
          />
        </div>
        <div className="flex gap-5 justify-end-safe w-full">
          {exchangeOptions.map((ex, i) => (
            <Button
              key={i}
              label={ex}
              className={`${
                exchange === ex ? "p-button-primary" : "p-button-outlined"
              }  !text-sm !px-3 !py-1 !h-10`}
              onClick={() => setExchange(ex)}
            />
          ))}
        </div>
      </div>

      {/* Quantity & Price */}
      <div className="flex w-full justify-between items-center space-x-20">
        <div className="flex flex-col w-1/2">
          <div className="flex w-full justify-between items-center-safe">
            <span>Quantity</span>
            <div className="w-fit flex items-center-safe space-x-2">
              <span>AMO</span>
              <InputSwitch checked={AMO} onChange={(e) => setAMO(e.value)} />
            </div>
          </div>
          <InputNumber
            className="w-full"
            value={quantity}
            onValueChange={(e) => setQuantity(e.value)}
            showButtons
            min={1}
          />
        </div>
        <div className="flex flex-col w-1/2">
          <label>Price</label>
          <InputNumber
            value={price}
            onValueChange={(e) => setPrice(e.value)}
            showButtons
            min={0}
          />
        </div>
      </div>

      {/* Products & Order Types */}
      <div className="flex w-full justify-between space-x-20">
        <div className="w-1/2">
          <label>Products</label>
          <div className="flex w-full space-x-5">
            {productOptions.map((opt) => (
              <ToggleButton
                key={opt}
                onLabel={opt}
                offLabel={opt}
                checked={product === opt}
                onChange={() => setProduct(opt)}
                className="!text-sm !w-full !py-1 !h-10"
              />
            ))}
          </div>
        </div>
        <div className="w-1/2">
          <label>Order Type</label>
          <div className="flex w-full space-x-5">
            {orderTypes.map((type) => (
              <ToggleButton
                key={type}
                onLabel={type}
                offLabel={type}
                checked={orderType === type}
                onChange={() => setOrderType(type)}
                className="!text-sm !w-full !py-1 !h-10" // Tailwind-style size control
              />
            ))}
          </div>
        </div>
      </div>

      {/* Trigger Price, Disclosed Qty, Validity */}
      <div className="flex justify-between items-center-safe space-x-20">
        <div className="w-full flex flex-col">
          <label>Trigger Price</label>
          <InputNumber
            value={triggerPrice}
            onValueChange={(e) => setTriggerPrice(e.value)}
            min={0}
          />
        </div>
        <div className="w-full flex flex-col">
          <label>Disclosed Quantity</label>
          <InputNumber
            value={disclosedQty}
            onValueChange={(e) => setDisclosedQty(e.value)}
            min={0}
          />
        </div>
        <div className="w-full flex flex-col">
          <label>Validity</label>
          <Dropdown
            value={validity}
            options={validityOptions.map((v) => ({ label: v, value: v }))}
            onChange={(e) => setValidity(e.value)}
          />
        </div>
      </div>

      {/* Margin Info */}
      <div className="flex justify-between items-center-safe border-y py-3">
        <div>
          <p className="m-0 text-sm text-500">Available Margin</p>
          <p className="text-lg font-bold">₹ 9,87,494.4</p>
        </div>
        <div>
          <p className="m-0 text-sm text-500">Required Margin</p>
          <p className="text-lg font-bold">₹ 14,961.67</p>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex justify-end-safe items-center-safe gap-2">
        <div className="flex gap-2">
          <Button
            label="Close"
            className="p-button-outlined"
            onClick={() => setVisible(false)}
          />
          <Button
            label="Proceed"
            onClick={() => placeNewOrder()}
            className="p-button-success"
          />
        </div>
      </div>
    </div>
  );
}
