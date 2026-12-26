// 시세: 현재가와 스프레드를 한 번에 (읽기 전용)
const { fetchJson } = require('./fetch-json.js');
const fetchQuote = async (rest) =>
  new Map(
    (await fetchJson(rest + '/ticker/bookTicker'))
      .filter((x) => +x.bidPrice > 0 && +x.askPrice > 0)
      .map((x) => [
        x.symbol,
        { price: (+x.askPrice + +x.bidPrice) / 2, spread: +x.askPrice / +x.bidPrice - 1 },
      ]),
  );
module.exports = { fetchQuote };
