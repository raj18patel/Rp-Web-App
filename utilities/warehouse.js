const { Exchanges } = require("@/utilities/constants");

const indexModel = {
  changeInRupees: 0,
  changeInRupeesColour: false,
  close: 0,
  exchange: "",
  high: 0,
  low: 0,
  lut: 0,
  open: 0,
  token: 0,
  value: 0,
};

export const indexesList = {};

export function setWSIndices(wsPacket) {
  const exchange = Exchanges[wsPacket?.exchange];
  const token = Number(wsPacket?.token);
  const tokenId = `${exchange}${token}`;
  const existingChangeInRupees = indexesList[tokenId]?.changeInRupees ?? 0;

  const changeInRupees = ((wsPacket?.value - wsPacket?.close) / 100).toFixed(2);
  const changeInRupeesColour =
    wsPacket?.value - wsPacket?.close - existingChangeInRupees > 0;
  const value = (wsPacket?.value / 100).toFixed(2);

  if (indexesList[tokenId] == null) {
    const ins = Object.assign({}, indexModel);

    ins.changeInRupees = changeInRupees;
    ins.changeInRupeesColour = changeInRupeesColour;

    ins.close = wsPacket?.close;
    ins.exchange = exchange;
    ins.high = wsPacket?.high;
    ins.low = wsPacket?.low;
    ins.lut = wsPacket?.lut;
    ins.open = wsPacket?.open;
    ins.token = token;
    ins.value = value;

    indexesList[tokenId] = ins;
  } else {
    indexesList[tokenId].changeInRupees = changeInRupees;
    indexesList[tokenId].changeInRupeesColour = changeInRupeesColour;

    indexesList[tokenId].close = wsPacket?.close;
    indexesList[tokenId].exchange = exchange;
    indexesList[tokenId].high = wsPacket?.high;
    indexesList[tokenId].low = wsPacket?.low;
    indexesList[tokenId].lut = wsPacket?.lut;
    indexesList[tokenId].open = wsPacket?.open;
    indexesList[tokenId].token = token;
    indexesList[tokenId].value = value;
  }

  // console.log(indexesList);
}
