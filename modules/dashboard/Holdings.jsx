"use client";

import { useEffect, useState, useCallback } from "react";
import { ApiEndpoints } from "@/utilities/constants";
import { ProgressSpinner } from "primereact/progressspinner";

import { Badge } from "primereact/badge";

import {
  apiBaseUrl,
  getClientID,
  getHoldingsCurrentValue,
  getHoldingsInvested,
  getHoldingsPlInPercentage,
  getHoldingsPlInRupees,
  getStandardApiHeaders,
  getTodaysProfitAndLossInPercentage,
  getTodaysProfitAndLossInRupees,
  thousandSeparator,
} from "@/utilities/global";
import axios from "axios";

export default function Holdings() {
  const [state, setState] = useState({
    currentValue: 0,
    invested: 0,
    overallPl: 0,
    overallPlp: 0,
    todaysPl: 0,
    todaysPlp: 0,
    total: 0,
  });

  const [isLoading, setIsLoading] = useState(false);

  const getFormattedValues = (key) => {
    const value = state[key];

    if (isNaN(value) || value === Infinity || value === -Infinity) {
      return "0";
    } else {
      return value;
    }
  };

  async function getHoldings() {
    try {
      setIsLoading(true);

      const response = await axios.post(
        apiBaseUrl + ApiEndpoints.holdings,
        {},
        {
          headers: getStandardApiHeaders(),
          params: {
            ClientID: getClientID(),
          },
        }
      );

      if (response.status === 200) {
        if (Array.isArray(response.data) && response.data.length) {
          let currentValue = 0;
          let invested = 0;
          let plr = 0;
          let overallPlp = 0;
          let todaysPlp = 0;
          let todaysPl = 0;

          response.data.forEach((fe) => {
            const ltp = parseFloat(fe.nse_ltp == "" ? fe.bse_ltp : fe.nse_ltp);
            const quantity = Math.floor(fe.position);

            invested += getHoldingsInvested(
              fe.buy_price,
              fe.position,
              fe.todays_sold_qty
            );
            currentValue += +getHoldingsCurrentValue(
              fe.collateral_qty,
              invested,
              ltp,
              quantity,
              fe.todays_sold_qty
            );
            plr += getHoldingsPlInRupees(currentValue, invested);
            todaysPl += getTodaysProfitAndLossInRupees(
              fe.buy_price,
              fe.close,
              ltp,
              quantity
            );

            overallPlp += getHoldingsPlInPercentage(invested, ltp, plr);
            todaysPlp += getTodaysProfitAndLossInPercentage(fe.close, ltp);
          });

          setState({
            currentValue,
            invested,
            overallPl: plr,
            todaysPl,
            overallPlp,
            todaysPlp,
            total: response.data.length,
          });
        }
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  }

  const uiCurrentValue = () => {
    const truncted = Math.trunc(state.currentValue);
    const value = isNaN(state.currentValue) ? 0 : thousandSeparator(truncted);

    return (
      <div className="flex flex-col w-1/2 items-end">
        <span className="uppercase font-regular-12 gray-text responsive-labels-8">
          Current
        </span>
        <span className="font-medium-20 black-text responsive-labels-9">
          <span>&#x20B9; {isLoading ? renderSpinner() : value}</span>
        </span>
      </div>
    );
  };

  const uiInvested = () => {
    const truncated = Math.trunc(state.invested);
    const value = isNaN(state.invested) ? 0 : thousandSeparator(truncated);

    return (
      <div className="flex flex-col w-1/2">
        <span className="uppercase font-regular-12 gray-text responsive-labels-8">
          Invested
        </span>
        <span className="font-medium-20 black-text responsive-labels-9">
          <span>&#x20B9; {isLoading ? renderSpinner() : value}</span>
        </span>
      </div>
    );
  };

  const uiOverallLossOrProfit = () => {
    const label = `Overall ${state.overallPl < 0 ? "Loss" : "Profit"}`;
    const truncated = Math.trunc(state.overallPl);
    const textColour = state.overallPl < 0 ? "sell-colour" : "buy-colour";
    const textStyle = `font-medium-20 responsive-labels-11 ${textColour}`;

    let value = 0;

    if (!isNaN(state.overallPl)) {
      value = `${thousandSeparator(truncated)} (${getFormattedValues(
        state.overallPlp
      )}%)`;
    }

    return (
      <div className="flex flex-col w-1/2">
        <span className="uppercase font-regular-12 gray-text responsive-labels-10">
          {label}
        </span>
        <span className={textStyle}>
          <span>&#x20B9; {isLoading ? renderSpinner() : value}</span>
        </span>
      </div>
    );
  };

  const uiTodaysLossOrProfit = () => {
    const label = `Today's ${state.todaysPl < 0 ? "Loss" : "Profit"}`;
    const textColour = state.todaysPl < 0 ? "sell-colour" : "buy-colour";
    const textStyle = `font-medium-20 responsive-labels-11 ${textColour}`;
    const truncated = Math.trunc(state.todaysPl);

    let value = 0;

    if (!isNaN(state.todaysPl)) {
      value = `${thousandSeparator(truncated)} (${getFormattedValues(
        state.todaysPlp
      )}%)`;
    }

    return (
      <div className="flex flex-col w-1/2 items-end">
        <span className="uppercase font-regular-12 gray-text responsive-labels-10">
          <span>{label}</span>
        </span>
        <span className={textStyle}>
          <span>&#x20B9; {isLoading ? renderSpinner() : value}</span>
        </span>
      </div>
    );
  };

  const renderSpinner = useCallback(() => {
    return (
      <ProgressSpinner
        style={{ width: "15px", height: "15px" }}
        strokeWidth="4"
        fill="var(--surface-ground)"
        animationDuration="1s"
      />
    );
  }, []);

  useEffect(() => {
    getHoldings();
  }, []);

  return (
    <div className="flex flex-col w-full p-3.5 space-y-3.5 cursor-pointer rounded border border-gray-300 shadow bg-gray-100">
      <div className="flex space-x-2.5 justify-start responsive-item-center">
        <span className="font-regular-24 black-text responsive-labels-7 text-2xl">
          Holdings <Badge value={state.total} size="large"></Badge>
        </span>
      </div>
      <div className="flex w-full justify-between items-center">
        {uiInvested()}
        <div className="w-px h-[40px] right-border" />
        {uiCurrentValue()}
      </div>
      <div className="flex w-full justify-between items-center">
        {uiOverallLossOrProfit()}
        <div className="w-px h-[40px] right-border" />
        {uiTodaysLossOrProfit()}
      </div>
    </div>
  );
}
