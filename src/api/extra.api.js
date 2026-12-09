import axios from "axios";
import { Axios } from "../constants/mainContent";

const COINGECKO_BASE_URL = 'https://api.coingecko.com/api/v3';

export const fetchSafePalLiveMarket = async () => {
    let baseUsd = null;
    let baseInr = null;

    // 1. Primary live SafePal feed from backend (/api/sfp-price?amount=1)
    try {
        const priceRes = await Axios.get('/sfp-price', { params: { amount: 1 } });
        const base = priceRes?.data?.data?.base;
        if (base && typeof base.usd === 'number') {
            baseUsd = base.usd;
            baseInr = typeof base.inr === 'number' ? base.inr : null;
        }
    } catch {
        // Ignore and fall back to CoinGecko
    }

    // 2. Enrich optionally with CoinGecko SafePal market stats & 7d sparkline
    let coin = null;
    try {
        const response = await axios.get(`${COINGECKO_BASE_URL}/coins/markets`, {
            params: {
                vs_currency: 'usd',
                ids: 'safepal',
                sparkline: true,
                price_change_percentage: '24h',
            },
            timeout: 8000,
        });
        coin = Array.isArray(response.data) ? response.data[0] : null;
    } catch {
        // Optional enrichment failed or rate-limited; continue with /sfp-price live data
    }

    if (baseUsd === null && (!coin || typeof coin.current_price !== 'number')) {
        throw new Error('SafePal live price data unavailable');
    }

    const currentPrice = baseUsd !== null ? baseUsd : Number(coin.current_price);

    return {
        id: 'safepal',
        symbol: 'SFP',
        name: 'SafePal',
        current_price: currentPrice,
        inr_price: baseInr,
        market_cap: coin?.market_cap || null,
        market_cap_rank: coin?.market_cap_rank || null,
        total_volume: coin?.total_volume || null,
        high_24h: coin?.high_24h || null,
        low_24h: coin?.low_24h || null,
        price_change_24h: coin?.price_change_24h || 0,
        price_change_percentage_24h: coin?.price_change_percentage_24h ?? null,
        circulating_supply: coin?.circulating_supply || null,
        total_supply: coin?.total_supply || null,
        sparkline_7d: Array.isArray(coin?.sparkline_in_7d?.price) ? coin.sparkline_in_7d.price : [],
        last_updated: coin?.last_updated || new Date().toISOString(),
        source: 'Safenex Live SafePal Feed',
        safenexParityUsd: 1,
    };
};

export const fetchCoinMarkets = async () => {
    try {
        const response = await axios.get(`${COINGECKO_BASE_URL}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false`);
        return response.data;
    } catch (error) {
        console.error("Error fetching coin markets:", error);
        throw error;
    }
};

export const fetchCoinChartData = async (coinId, days = 30) => {
    try {
        const response = await axios.get(`${COINGECKO_BASE_URL}/coins/${coinId}/ohlc?vs_currency=usd&days=${days}`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching chart data for ${coinId}:`, error);
        throw error;
    }
};