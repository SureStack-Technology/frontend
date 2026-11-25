export const TRACKED_TOKENS = [
  { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin' },
  { id: 'ethereum', symbol: 'ETH', name: 'Ethereum' },
  { id: 'tether', symbol: 'USDT', name: 'Tether' },
  { id: 'usd-coin', symbol: 'USDC', name: 'USD Coin' },
  { id: 'binancecoin', symbol: 'BNB', name: 'BNB' },
  { id: 'solana', symbol: 'SOL', name: 'Solana' },
  { id: 'ripple', symbol: 'XRP', name: 'XRP' },
  { id: 'cardano', symbol: 'ADA', name: 'Cardano' },
  { id: 'dogecoin', symbol: 'DOGE', name: 'Dogecoin' },
  { id: 'avalanche-2', symbol: 'AVAX', name: 'Avalanche' },
];

export const MARKET_API_BASE = import.meta.env.DEV ? '/market-api' : 'https://api.coingecko.com/api/v3';

const MARKETS_PATH = '/coins/markets';
const REQUEST_TIMEOUT_MS = 15000;

const num = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export async function fetchMarketData() {
  const params = new URLSearchParams({
    vs_currency: 'usd',
    ids: TRACKED_TOKENS.map((token) => token.id).join(','),
    price_change_percentage: '1h,24h,7d',
    sparkline: 'false',
  });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${MARKET_API_BASE}${MARKETS_PATH}?${params.toString()}`, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Market data request failed (HTTP ${response.status}).`);
    }

    const body = await response.json();
    if (!Array.isArray(body)) {
      throw new Error('Market data response was not a list of tokens.');
    }

    const byId = new Map(body.map((item) => [item?.id, item]));

    return TRACKED_TOKENS.reduce((markets, token) => {
      const item = byId.get(token.id);
      if (!item) return markets;

      markets.push({
        id: token.id,
        symbol: String(item.symbol || token.symbol).toUpperCase(),
        name: item.name || token.name,
        image: item.image || '',
        price: num(item.current_price),
        change1h: num(item.price_change_percentage_1h_in_currency),
        change24h: num(item.price_change_percentage_24h_in_currency),
        change7d: num(item.price_change_percentage_7d_in_currency),
        marketCap: num(item.market_cap),
        volume24h: num(item.total_volume),
        lastUpdated: item.last_updated || null,
      });
      return markets;
    }, []);
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error('Market data request timed out. Please try again.');
    }
    if (error instanceof TypeError) {
      throw new Error(`Unable to reach the market data service: ${error.message}`);
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export function deriveFeatures(market) {
  const change1h = num(market?.change1h);
  const change24h = num(market?.change24h);
  const change7d = num(market?.change7d);
  const marketCap = num(market?.marketCap);
  const volume24h = num(market?.volume24h);

  return {
    volatility_24h: clamp(Math.abs(change24h) / 15, 0.01, 1),
    volatility_1h: clamp(Math.abs(change1h) / 5, 0.001, 1),
    trend_7d: clamp(change7d / 50, -1, 1),
    liquidity_depth: marketCap > 0 ? clamp(volume24h / marketCap, 0, 1) : 0,
    log_market_cap: Math.log10(Math.max(marketCap, 1)),
    log_volume_24h: Math.log10(Math.max(volume24h, 1)),
  };
}
