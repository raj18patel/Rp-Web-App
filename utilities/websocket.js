"use client";

import { TcodePacketLength } from "@/utilities/constants";
import { convertByteArrayToLong, getJwt } from "@/utilities/global";
import { setWSIndices } from "@/utilities/warehouse";
/* eslint eqeqeq: "off", no-tabs: "off", indent: "off", react/jsx-indent: "off", semi: "off", comma-dangle: "off", quotes: "off", space-before-function-paren: "off", jsx-quotes: "off", react/jsx-indent-props: "off", react/jsx-closing-bracket-location: "off", array-callback-return: "off", object-shorthand: "off", multiline-ternary: "off", camelcase: "off", no-unused-vars: "off", semi: "off", indent: "off" */

// Imports
let socket;

// Functions
const connectWebSocket = () => {
  return new Promise((resolve, reject) => {
    socket = new WebSocket(
      `wss://mmapi.saral-info.com:26004/apitoken=${getJwt()}`
    );
    socket.binaryType = "arraybuffer";

    socket.onopen = function () {
      console.info("Websocket Connected");
      resolve(true);
    };

    socket.onmessage = function (message) {
      convertArrayBufferToInteger(message.data);
      document.dispatchEvent(new Event("priceUpdate"));
    };

    socket.onclose = async function () {
      console.info("Websocket Closed");
    };

    socket.onerror = function (error) {
      console.error("WebSocket Error:", error);
      reject();
    };
  });
};

const convertArrayBufferToInteger = (receivedPayload) => {
  const arrayPayload = new Uint8Array(receivedPayload);
  let index = 0;

  do {
    const tCode = convertByteArrayToLong(arrayPayload.slice(index, index + 2));

    // We use an object lookup instead of a function for memory and performance benefits
    // A function uses o(n) whereas an object lookup uses o(1) which is very faster
    const packetLength = TcodePacketLength[tCode];

    switch (tCode) {
      case 4:
        processIndicePacket(arrayPayload, index + 2);
        break;
      default:
        break;
    }

    index += packetLength;
  } while (index < arrayPayload.length);
};

const processIndicePacket = (arrayPayload, index) => {
  const exchange = convertByteArrayToLong(
    arrayPayload?.slice(index, index + 2)
  );
  index += 2;
  const token = convertByteArrayToLong(arrayPayload?.slice(index, index + 4));
  index += 4;
  const value = convertByteArrayToLong(arrayPayload?.slice(index, index + 4));
  index += 4;
  const open = convertByteArrayToLong(arrayPayload?.slice(index, index + 4));
  index += 4;
  const high = convertByteArrayToLong(arrayPayload?.slice(index, index + 4));
  index += 4;
  const low = convertByteArrayToLong(arrayPayload?.slice(index, index + 4));
  index += 4;
  const close = convertByteArrayToLong(arrayPayload?.slice(index, index + 4));
  index += 4;
  const lut = convertByteArrayToLong(arrayPayload?.slice(index, index + 4));

  setWSIndices({ exchange, token, value, open, high, low, close, lut });
};

const sendWebSocketMessage = (action, source, payload) => {
  if (socket?.readyState === 1) {
    if (action != "disconnect") {
      if (process.env.NODE_ENV === "development") {
        const label = action == "Subscribe" ? "--Subscribe" : action;
        console.log(`${label} ${source}`, payload);
      }

      const jsonMessage = JSON.stringify({
        a: payload?.a,
        x: payload?.x,
        v: payload?.v,
      });

      socket.send(jsonMessage);
    } else {
      //console.info(USER_MESSAGES.websocketClosed);
      //hasWebsocketClosedDueToSessionExpiry();
      socket.close();
    }
  }
};

export { connectWebSocket, sendWebSocketMessage };
