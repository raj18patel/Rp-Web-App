"use-client";

import axios from "axios";
import Tippy from "@tippyjs/react";
import "tippy.js/dist/tippy.css";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { useEffect, useState } from "react";
import { ApiEndpoints, Exchanges } from "./../utilities/constants";
import {
  getClientID,
  getStandardApiHeaders,
  Storages,
} from "./../utilities/global";
import { Dropdown } from "primereact/dropdown";
import { VirtualScroller } from "primereact/virtualscroller";
import { classNames } from "primereact/utils";
import OrderForm from "@/pages/OrderForm";
import eventEmitter from "@/utilities/eventEmitter";

export default function Watchlistt() {
  const [search, setSearch] = useState("");
  const [stocks, setStocks] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [selectedWatchlist, setSelectedWatchlist] = useState({});
  const [visible, setVisible] = useState(false);
  const [isOrderBoxOpen, setIsOrderBoxOpen] = useState(false);
  const [selectedScrip, setSelectedScrip] = useState({});
  const [genre, setGenre] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [options, setOptions] = useState([]);
  const [arr, setArr] = useState([]);
  const [isPvLoading, setIsPvLoading] = useState(false);
  const [isAddScripLoading, setIsAddScripLoading] = useState(false);
  const [orderForm, setOrderForm] = useState(null);
  const [buy, setBuy] = useState(true);

  let apiBaseUrl = "https://mmapi.saral-info.com:26001/MoneyMakerApi/v1/";

  async function setDefaultPriceView(arr) {
    try {
      const name = arr.value;
      console.log(arr);

      const response = await axios.post(
        apiBaseUrl + ApiEndpoints.updateDefaultPriceView,
        {},
        {
          headers: getStandardApiHeaders(),
          params: {
            ClientID: getClientID(),
            PriceViewName: name,
          },
        }
      );

      if (response.status === 200) {
        console.log(arr);
      }
    } catch (error) {
      console.log(error);
    }
  }

  // for storing values in form of label and values and original items in arr
  const formatDropdownOptions = (watchlist) => {
    const arr = watchlist.map((item) => ({
      label: `${item.name.toUpperCase()} (${item.scrips.length})`,
      value: item.name,
      item: item,
    }));
    setArr(arr);
    return arr;
  };

  async function getPriceView() {
    try {
      setIsPvLoading(true);

      const response = await axios.post(
        apiBaseUrl + ApiEndpoints.priceview,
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
          setWatchlist(response.data);
          setSelectedWatchlist(response.data.filter((f) => f.isdefault).at(0));
          console.log(response.data);
          const dropdownItems = formatDropdownOptions(response.data);
          setOptions(dropdownItems);
        }
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsPvLoading(false);
    }
  }

  async function getSearchResults() {
    if (search.length > 2) {
      try {
        setIsLoading(true);

        const response = await axios.post(
          apiBaseUrl + ApiEndpoints.scripSearch,
          {},
          {
            headers: getStandardApiHeaders(),
            params: {
              searchString: search.toUpperCase(),
              genre,
            },
          }
        );

        setStocks(response.data);
      } catch (error) {
        console.log("Error", error);
      } finally {
        setIsLoading(false);
      }
    }
  }

  async function removeScripToWatchlist(obj) {
    console.log(obj);
    try {
      setIsAddScripLoading(true);
      const del = `${Exchanges[obj.exchange]}${obj.token}`;
      let scrips = selectedWatchlist?.scrips?.map(
        (m) => `${Exchanges[m.exchange]}${m.token}`
      );
      scrips = scrips.filter((m) => m !== del);

      const body = {
        client_id: getClientID(),
        name: selectedWatchlist?.name,
        lastmodified: selectedWatchlist?.lastmodified,
        isdefault: selectedWatchlist?.isdefault,
        scrips,
      };

      const response = await axios.post(
        apiBaseUrl + ApiEndpoints.updatePriceView,
        body,
        { headers: getStandardApiHeaders() }
      );

      if (response.status === 200) {
        console.log("done done");
        getPriceView();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsAddScripLoading(false);
    }
  }

  useEffect(() => {
    getPriceView();
  }, []);

  useEffect(() => {
    getSearchResults();
  }, [search]);

  const getItemByValue = (array, value) => {
    const found = array.find((obj) => obj.value === value);
    setDefaultPriceView(found);
    return found ? found.item : null;
  };

  const itemTemplate = (scrip, options) => {
    const className = classNames(
      "border p-2 rounded flex justify-between mb-1 items-center bg-white",
      {
        "surface-hover": options.odd,
      }
    );

    return (
      <div
        className={className}
        style={{ height: options.props.itemSize + "px" }}
      >
        <div>
          <div
            className="text-sm"
            onClick={() => {
              Storages.Cookie.set(
                "NewScripTokenId",
                Exchanges[scrip.exchange] + scrip.token
              );
              eventEmitter.emit("openScripDetails", 1);
            }}
          >
            {scrip.name}
          </div>
          <div className="flex flex-row gap-3 justify-content-center align-items-center">
            <span className="text-sm rounded">{`${scrip.ltp}`}</span>
            <button
              onClick={() => {
                setOrderForm(scrip);
                setVisible(true);
                setBuy(true);
              }}
              className="bg-green-500 px-1 border rounded-s-md text-white  hover:bg-green-300"
            >
              Buy
            </button>
            <button
              className="bg-red-500 px-1 border rounded-e-md text-white  hover:bg-red-400"
              onClick={() => {
                setOrderForm(scrip);
                setVisible(true);
                setBuy(false);
              }}
            >
              Sell
            </button>
          </div>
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
      </div>
    );
  };

  const getTooltipContent = (scrips) => (
    <div className="max-w-xs">
      <ul className="text-sm">
        {scrips.slice(0, 20).map((m, idx) => (
          <li key={idx}>
            {idx + 1}. {m.symbol} {Exchanges[m.exchange]}
          </li>
        ))}
      </ul>
      {scrips.length > 20 && (
        <div className="text-blue-500 mt-1 font-medium">
          {scrips.length - 20} more...
        </div>
      )}
    </div>
  );

  const itemTemplatee = (option) => {
    return (
      <Tippy content={getTooltipContent(option.item.scrips)} placement="right">
        <div className="cursor-pointer">{option.label}</div>
      </Tippy>
    );
  };

  useEffect(() => {
    if (Object.keys(selectedScrip).length) {
      setIsOrderBoxOpen(true);
    } else {
      setIsOrderBoxOpen(false);
    }
  }, [selectedScrip]);

  const headerStyle = (scrip) => {
    console.log(scrip);
    return (
      <div className="flex flex-row justify-content-end">
        <span>{scrip.name}</span>
      </div>
    );
  };

  return (
    <ul className="space-y-3 h-full ">
      <div className="w-full mx-auto ">
        <Dropdown
          value={selectedWatchlist.name}
          options={options}
          onChange={(e) => {
            console.log(arr);
            const item = getItemByValue(arr, e.value);
            setSelectedWatchlist(item);
          }}
          placeholder={selectedWatchlist.name}
          className="w-full border rounded flex justify-between items-center bg-white"
          itemTemplate={itemTemplatee}
        />

        <Dialog
          header={() => headerStyle(orderForm)}
          visible={visible}
          style={{ width: "60%" }}
          onHide={() => {
            if (!visible) return;
            setVisible(false);
          }}
        >
          {orderForm !== null && (
            <OrderForm
              m={orderForm}
              setVisible={setVisible}
              buyState={buy}
              pr={orderForm}
            />
          )}
        </Dialog>
      </div>
      <div className="flex h-[calc(100%-125px)] justify-content-center">
        <VirtualScroller
          items={selectedWatchlist.scrips}
          itemSize={50}
          itemTemplate={itemTemplate}
          className="flex w-full rounded justify-between items-center"
        />
      </div>
    </ul>
  );
}
